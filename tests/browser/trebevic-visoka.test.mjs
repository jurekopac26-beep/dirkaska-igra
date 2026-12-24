// @run 150 s
// @run with ^js/world-(trebevic|prelaz)\.js$|^js/world\.js$
// Trebević on VISOKA and SREDNJA within the budget (CLAUDE.md: up to ~300 draw calls and ~900 thousand vertices; B671, K187). The dense spruce
// forest is kept under it by the look's switches (js/world-trebevic.js): treeShadowLo 2 (the trees' shadows from a hull over the crown, cast by
// its faces away from the sun, its waist 0.65 of the crown's: the crowns no darker than under their own shadows), treeFarHi (the forest far
// from the road one spot in four on VISOKA), treeLodHi / treeLodMed (the light tree past 90 m from the camera on VISOKA / SREDNJA), treeLodFar
// (the far shape past 170 m; treeLodCone, K206: the light spruce's tiers pyramids and the far shape one pyramid, spires as the full trees) and shrubShadowHi (the low mats without shadows on VISOKA). Here the game is opened as a
// player with a large screen has it (1600x900, zoom 1.4, behind the car), the car put at the lap's heaviest places and one frame's WebGL work
// counted (all passes). Fails when a place needs more than 900 thousand vertices or 300 draw calls: so when one of the switches is taken out.
// And the switches themselves: in the look, and at work in the built world (the shadow copies with the hull's material, the trees' chunks
// with the three shapes).
//   node tests/browser/trebevic-visoka.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('Trebević: VISOKA and SREDNJA within the budget');
const PLACES = [1080, 1360, 2160, 2320, 3960], MAX_V = 900e3, MAX_C = 300;   // (m from the start: the heaviest of the 116 places 40 m apart, before and after the switches)
const look = fs.readFileSync(path.join(REPO, 'js', 'world-trebevic.js'), 'utf8');
for (const [k, re] of [['treeShadowLo', /treeShadowLo: 2\b/], ['treeFarHi', /treeFarHi: [1-9]\d*\b/], ['treeLodHi', /treeLodHi: [1-9]\d*\b/], ['treeLodFar', /treeLodFar: [1-9]\d*\b/],
  ['treeLodMed', /treeLodMed: [1-9]\d*\b/], ['treeLodCone', /treeLodCone: 1\b/], ['shrubShadowHi', /shrubShadowHi: 0\b/]]) T.check(`the look has the switch ${k}`, re.test(look));

const srv = await serve(), browser = await launch();
try {
  for (const detail of ['high', 'med']) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail, shadows: 1, camera: 'chase', zoom: 1.4 }, { width: 1600, height: 900 }, { seed: 11 });
    await page.evaluate(() => {
      window.__gl = { calls: 0, verts: 0 };
      const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
      const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
      wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
    });
    await startTrack(page, 'trebevic');
    const r = await page.evaluate((places) => {
      const g = window.__game, R = g.race, T = R.track, P = R.player, W = Render.world; g.pause(); Render.resize();
      const s = [], shapes = new Set();
      for (const m of places) {
        const i = T.idx((((T.startS + m) % T.len) + T.len) % T.len), off = T.rl ? T.rl[i] : 0;
        P.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) P.y = P.py = T.hy[i];
        P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = P.vz = 0;
        for (let k = 0; k < 60; k++) { for (const c of R.cars) { c.vx = 0; c.vz = 0; c.w = 0; } P.inThr = 0; P.inBrk = 1; P.inSteer = 0; R.step(1 / 120); }
        Render.resetCam(); for (let k = 0; k < 6; k++) Render.frame(1 / 60, 1, P, 'chase', {});
        const c0 = __gl.calls, v0 = __gl.verts; Render.frame(1 / 60, 1, P, 'chase', {}); s.push([m, __gl.calls - c0, __gl.verts - v0]);
      }
      // the switches at work: the trees' shadow copies (their material casting from one side alone), the trees' chunks in more than one shape
      let hull = 0, copies = 0; for (const [sm] of W.shadowLo || []) { copies++; if (sm.material.shadowSide === THREE.FrontSide && sm.material.side === THREE.FrontSide) hull++; }
      return { s, treeLod: W.treeLod | 0, copies, hull };
    }, PLACES);
    const name = detail === 'high' ? 'VISOKA' : 'SREDNJA';
    for (const [m, c, v] of r.s) T.check(`${name}, ${m} m: at most ${MAX_V / 1e3} thousand vertices and ${MAX_C} draw calls`, v <= MAX_V && c <= MAX_C, `${Math.round(v / 1e3)}k, ${c} calls`);
    T.check(`${name}: the trees' chunks swap to the lighter shapes (treeLod), their shadows come from the hulls`, r.treeLod > 50 && r.hull > 50, `treeLod ${r.treeLod}, copies ${r.copies}, hulls ${r.hull}`);
    T.check(`${name}: no errors`, errors.length === 0, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
} finally {
  await browser.close(); await srv.close();
}
T.done();
