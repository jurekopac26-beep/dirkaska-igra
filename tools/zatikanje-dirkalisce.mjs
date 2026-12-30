#!/usr/bin/env node
// Zatikanje na dirkališču na računalniku (docs/zatikanje-dirkalisca.md): prava zanka igre (js/game.js frame) čez ves krog z 8 avti, suho, dan,
// poletje, kakovost Visoka, podrobnosti po izbiri. Ura je umetna in stalna (--hz, 60), zato je vsaka slika v vsakem teku ista in se dva teka
// (--teki=2) primerjata sliko za sliko: velja krajši čas (brez motenj drugih procesov). Klici risanja se samo štejejo (klici, oglišča),
// ne izvedejo: programski risalnik vsebnika bi jih delal 100 ms. Čas slike je zato delo glavne niti: fizika, risanje (JS), zvok, HUD, priprava
// senčil, tekstur in geometrije. Prvo risanje s senčilom med dirko je zapisano posebej (gonilnik na Windows senčilo dokonča šele takrat).
//   node tools/zatikanje-dirkalisce.mjs --proga=suzuka [--podrobnosti=high|med|low] [--avti=8] [--teki=2] [--sek=0 (ves krog)] [--izhod=pot.json]
//   --profil: funkcije v slikah nad --prag=8 ms;  --vrhovi: kaj je risano v najtežji sliki (oglišča po predmetih);  --koren=<mapa>: druga kopija igre
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const KOREN = path.resolve(arg('koren', path.join(path.dirname(new URL(import.meta.url).pathname), '..')));
const { serve, launch, openGame, startTrack } = await import(pathToFileURL(path.join(KOREN, 'tests/browser/lib.mjs')).href);
const ID = arg('proga', 'suzuka'), DET = arg('podrobnosti', 'high'), SEK = +arg('sek', 0), AVTI = +arg('avti', 8), HZ = +arg('hz', 60), PRAG = +arg('prag', 8), TEKI = +arg('teki', 2), TRK = arg('trk', '54').split(',').map(Number);
const PROFIL = process.argv.includes('--profil'), VRHOVI = process.argv.includes('--vrhovi'), r1 = (x) => Math.round(x * 10) / 10;

const init = () => {
  const Z = window.__zd = { cbs: [], man: false, stub: false, ms: { sim: 0, ris: 0, zvok: 0 }, steps: 0, gl: {}, k: 0, v: 0, prvi: [], znan: new WeakSet(), pr: null }, raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => { if (Z.man) { Z.cbs.push(cb); return Z.cbs.length; } return raf((ts) => { if (Z.man) Z.cbs.push(cb); else cb(ts); }); };
  const P = WebGL2RenderingContext.prototype;
  for (const [k, names] of Object.entries({ sencila: ['compileShader', 'linkProgram', 'getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getUniformLocation'], teksture: ['texImage2D', 'texSubImage2D', 'texStorage2D', 'compressedTexImage2D', 'generateMipmap', 'renderbufferStorage', 'renderbufferStorageMultisample'], medpom: ['bufferData'], osvezi: ['bufferSubData'] })) {
    Z.gl[k] = { n: 0, ms: 0, b: 0 };
    for (const nm of names) { const f = P[nm]; if (!f) continue; const G = Z.gl[k]; P[nm] = function (...a) { const t = performance.now(), r = f.apply(this, a); G.ms += performance.now() - t; if (k !== 'sencila' || nm === 'linkProgram') G.n++; if (k === 'medpom') G.b += a[1] && a[1].byteLength || +a[1] || 0; else if (k === 'osvezi') G.b += a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : a[2] && a[2].byteLength || 0; return r; }; }
  }
  const U = P.useProgram; P.useProgram = function (p) { Z.pr = p; return U.call(this, p); };
  const D = (nm, cnt) => { const f = P[nm]; P[nm] = function (...a) { Z.k++; Z.v += cnt(a); const p = Z.pr; if (p && !Z.znan.has(p)) { Z.znan.add(p); Z.prvi.push([p, Z.nm]); } if (!Z.stub) return f.apply(this, a); }; };
  D('drawArrays', a => a[2]); D('drawElements', a => a[1]); D('drawArraysInstanced', a => a[2] * a[3]); D('drawElementsInstanced', a => a[1] * a[4]);
};

async function tek() {
  const srv = await serve(KOREN), browser = await launch(['--autoplay-policy=no-user-gesture-required']);
  try {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: DET, shadows: 1, camera: 'chase', sound: 1, rivals: AVTI - 1, laps: 1, track: ID }, { width: 1600, height: 900 }, { seed: 12345, adaptive: true, init });
    await startTrack(page, ID);
    await page.evaluate(async () => { if (Render.world && Render.world.landmarkLoad) await Render.world.landmarkLoad; });
    const cdp = await ctx.newCDPSession(page), gc = [], zig = [];
    cdp.on('Tracing.dataCollected', d => { for (const e of d.value) { if ((e.name === 'MinorGC' || e.name === 'MajorGC') && e.ph === 'X') gc.push({ k: e.name, ms: e.dur / 1000, ts: e.ts }); else if (e.name === 'TimeStamp' && /^zd\d+$/.test(e.args.data.message)) zig.push([+e.args.data.message.slice(2), e.ts]); } });
    const konec = new Promise(r => cdp.once('Tracing.tracingComplete', r));
    await cdp.send('Tracing.start', { categories: 'devtools.timeline,v8', transferMode: 'ReportEvents' });
    if (PROFIL) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 250 }); await cdp.send('Profiler.start'); }
    const R = await page.evaluate(async ([sek, hz, TRK, VR]) => {
      const g = window.__game, Z = window.__zd, wait = (ms) => new Promise(r => setTimeout(r, ms));
      let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const ov = (o, k, m) => { const f = o[k]; o[k] = function (...a) { const t = performance.now(), r = f.apply(this, a); Z.ms[m] += performance.now() - t; return r; }; };
      ov(Render, 'frame', 'ris'); ov(Sfx, 'update', 'zvok'); { const f = Core.Race.prototype.step; Core.Race.prototype.step = function (...a) { const t = performance.now(), r = f.apply(this, a); Z.ms.sim += performance.now() - t; Z.steps++; return r; }; }
      { const f = THREE.Matrix3.prototype.getNormalMatrix; THREE.Matrix3.prototype.getNormalMatrix = function (m) { Z.nm = this; return f.call(this, m); }; }   // (three to pokliče tik pred risanjem predmeta: ime ob prvem risanju s senčilom)
      Z.man = true; await wait(50); g.autoDrive = true; g.wxNext = { rain: 0 }; g.onAction('restart'); Z.stub = true;
      const chan = new MessageChannel(); let nxt = null; chan.port1.onmessage = () => { const f = nxt; nxt = null; f && f(); }; const odmor = () => new Promise(r => { nxt = r; chan.port2.postMessage(0); });
      let now = performance.now(), tg = null, trk = 0; const fr = [], T = 1000 / hz, prvi = []; let naj = 0, najV = null, pot = 0, ps = null; const L = g.race.track.len || g.race.track.length || g.race.track.L;
      for (let k = 0; k < 60000; k++) {
        const race = g.race, P = race && race.player;
        if (race && race.state === 'racing' && tg == null) tg = now;
        if (tg != null && trk < TRK.length && race.time > TRK[trk]) { trk++; P.vx += -Math.sin(P.h) * 13; P.vz += Math.cos(P.h) * 13; }   // (trk: sunek vstran)
        const cbs = Z.cbs; Z.cbs = []; if (!cbs.length) { await wait(5); continue; }
        const A = { ...Z.ms }, G = {}; for (const q in Z.gl) G[q] = { ...Z.gl[q] }; Z.k = 0; Z.v = 0; Z.prvi.length = 0; const st = Z.steps;
        console.timeStamp('zd' + fr.length); const t0 = performance.now(); for (const cb of cbs) cb(now); const d = performance.now() - t0;
        const f = { t: tg == null ? -1 : (now - tg) / 1000, s: P && P.q ? P.q.s : -1, d: P ? P.lap || 0 : 0, ms: d, n: Z.steps - st, sim: Z.ms.sim - A.sim, ris: Z.ms.ris - A.ris, zvok: Z.ms.zvok - A.zvok, k: Z.k, v: Z.v, p: Z.prvi.length };
        for (const q in Z.gl) { f[q] = Z.gl[q].n - G[q].n; f[q + 'Ms'] = Z.gl[q].ms - G[q].ms; f[q + 'B'] = Z.gl[q].b - G[q].b; }
        if (Z.prvi.length && tg != null) for (const [p, nm] of Z.prvi) {
          const q = Render.info().programs.find(x => x.program === p); let o = null; Render.scene.traverse(x => { if (x.normalMatrix === nm) o = x; });
          const pot = []; for (let x = o; x && pot.length < 5; x = x.parent) pot.unshift((x.name || x.type) + (x.isInstancedMesh ? '×' + x.count : ''));
          prvi.push([+f.t.toFixed(1), Math.round(f.s) + ' m', q ? q.name : '?', pot.join('/')]);
        }
        fr.push(f);
        if (VR && tg != null && f.v > naj * 1.02) { naj = f.v; najV = []; const cam = Render.camera, fs = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
          Render.scene.traverseVisible(o => { if (!(o.isMesh || o.isPoints || o.isLine) || !o.geometry) return; const ge = o.geometry, n = (ge.index ? Math.min(ge.index.count, ge.drawRange.count) : Math.min(ge.attributes.position ? ge.attributes.position.count : 0, ge.drawRange.count)) * (o.isInstancedMesh ? o.count : 1); const vid = !o.frustumCulled || fs.intersectsObject(o); najV.push([n, vid, o.castShadow, (() => { let q = o, s = ''; for (let i = 0; q && i < 4; i++, q = q.parent) s += '/' + (q.name || q.type) + (q.userData && q.userData.k || ''); return s; })(), o.material && (o.material.name || o.material.type) + (o.material.map ? '+map' : ''), Math.round(cam.position.distanceTo((ge.boundingSphere || (ge.computeBoundingSphere(), ge.boundingSphere)).center.clone().applyMatrix4(o.matrixWorld)))]); });
          najV.sort((a, b) => b[0] - a[0]); najV = { t: f.t, s: f.s, v: f.v, L: najV.slice(0, 400) }; }
        if (tg != null) { if (ps != null) { let q = f.s - ps; if (q < -L / 2) q += L; else if (q > L / 2) q -= L; pot += q; } ps = f.s; }
        now += T; if (tg != null && (sek ? now - tg >= sek * 1000 : g.race.player.finished || pot > L + 50 || now - tg > 300000)) break;
        await odmor();
      }
      return { fr, prvi, avti: g.race.cars.length, adapt: [g.adapt.dyn, g.adapt.fx, g.adapt.lite], najV, len: L };
    }, [SEK, HZ, TRK, VRHOVI]);
    let prof = null; if (PROFIL) prof = (await cdp.send('Profiler.stop')).profile;
    await cdp.send('Tracing.end'); await konec; zig.sort((a, b) => a[1] - b[1]);
    const najdi = (ts) => { let lo = 0, hi = zig.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (zig[m][1] <= ts) { k = m; lo = m + 1; } else hi = m - 1; } return k; };
    for (const f of R.fr) { f.gc = 0; f.gcK = ''; } R.gcVse = 0;
    for (const e of gc) { const i = najdi(e.ts); if (i < 0) continue; const f = R.fr[zig[i][0]]; if (f && f.t >= 0) R.gcVse += e.ms; if (!f || (e.ts - zig[i][1]) / 1000 > f.ms) continue; f.gc += e.ms; if (e.k === 'MajorGC') f.gcK = 'M'; }
    R.errors = errors.slice(0, 3); R.prof = prof; R.zig = zig; R.najdi = najdi; await ctx.close(); return R;
  } finally { await browser.close(); await srv.close(); }
}
const T = []; for (let i = 0; i < TEKI; i++) T.push(await tek());
const R = T[0], isti = T.every(x => x.fr.length === R.fr.length), F = R.fr.map((f, i) => { let b = f; if (isti) for (const x of T) if (x.fr[i].ms < b.ms) b = x.fr[i]; return b; }), D = F.filter(f => f.t >= 0);
const kv = (L, k, q) => { const m = L.map(f => f[k]).sort((a, b) => a - b); return m[Math.min(m.length - 1, Math.floor(m.length * q))]; }, sum = (L, k) => L.reduce((a, f) => a + f[k], 0), nad = (x) => D.filter(f => f.ms > x).length;
const izpis = { proga: ID, podrobnosti: DET, avti: R.avti, isti, slik: D.length, p50: r1(kv(D, 'ms', 0.5)), p95: r1(kv(D, 'ms', 0.95)), p99: r1(kv(D, 'ms', 0.99)), max: r1(kv(D, 'ms', 1)), nad8: nad(8.3), nad16: nad(16.7), nad25: nad(25), povp: { fizika: r1(sum(D, 'sim') / D.length), risanje: r1(sum(D, 'ris') / D.length), zvok: r1(sum(D, 'zvok') / D.length), ostalo: r1((sum(D, 'ms') - sum(D, 'sim') - sum(D, 'ris') - sum(D, 'zvok')) / D.length) },
  klici: [Math.round(sum(D, 'k') / D.length), kv(D, 'k', 1)], kOgl: [Math.round(sum(D, 'v') / D.length / 1000), Math.round(kv(D, 'v', 1) / 1000)], nad900: D.filter(f => f.v > 9e5).length, gc: r1(R.gcVse), sencila: sum(D, 'sencila'), prvoRisanje: R.prvi.length, tekstur: sum(D, 'teksture'), medpomMB: r1(sum(D, 'medpomB') / 1048576), osveziMB: r1(sum(D, 'osveziB') / 1048576), adapt: R.adapt, napake: R.errors };
const vrst = (f) => `t ${f.t.toFixed(1)} s ${Math.round(f.s)} m ${r1(f.ms)} ms: fizika ${r1(f.sim)} (${f.n}), risanje ${r1(f.ris)}, zvok ${r1(f.zvok)}, ostalo ${r1(f.ms - f.sim - f.ris - f.zvok)}, GC ${r1(f.gc)}${f.gcK}, ${Math.round(f.v / 1000)}k` + (f.sencila ? `, senčila ${f.sencila} (${r1(f.sencilaMs)})` : '') + (f.p ? `, prvo risanje ${f.p}` : '') + (f.teksture ? `, teksture ${f.teksture} (${r1(f.tekstureMs)})` : '') + (f.medpom ? `, medpomnilniki ${f.medpom} (${r1(f.medpomMs)}, ${Math.round(f.medpomB / 1024)} kB)` : '');
izpis.najdaljse = [...D].sort((a, b) => b.ms - a.ms).slice(0, 14).map(vrst); izpis.prvi = R.prvi;
izpis.tezke = []; for (const f of [...D].sort((a, b) => b.v - a.v)) if (izpis.tezke.length < 6 && !izpis.tezke.some(x => Math.abs(x[0] - f.s) < 150)) izpis.tezke.push([Math.round(f.s), Math.round(f.v / 1000), f.k]);
if (R.prof) {
  const nd = new Map(R.prof.nodes.map(n => [n.id, n])), L = new Map(), V = new Map(); let ts = R.prof.startTime; for (const n of R.prof.nodes) for (const c of n.children || []) nd.get(c).par = n; const ZC = new Map(R.zig);
  R.prof.samples.forEach((s, j) => { const dt = R.prof.timeDeltas[j]; ts += dt; const i = R.najdi(ts); if (i < 0) return; const f = R.fr[R.zig[i][0]]; if (!f || f.t < 0 || f.ms < PRAG || (ts - R.zig[i][1]) / 1000 > f.ms) return;
    const n = nd.get(s), im = (q) => q.callFrame.functionName + ' ' + q.callFrame.url.split('/').pop().split('?')[0] + ':' + (q.callFrame.lineNumber + 1), k = im(n); L.set(k, (L.get(k) || 0) + dt / 1000); const v = new Set(); for (let q = n; q; q = q.par) { const u = im(q); if (!v.has(u)) { v.add(u); V.set(u, (V.get(u) || 0) + dt / 1000); } } });
  const top = (M, n) => [...M].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${r1(v)} ${k}`); izpis.lastni = top(L, 35); izpis.skupaj = top(V, 60);
}
if (VRHOVI) izpis.vrhovi = R.najV;
const iz = arg('izhod', ''); if (iz) { fs.mkdirSync(path.dirname(path.resolve(iz)), { recursive: true }); fs.writeFileSync(iz, JSON.stringify({ ...izpis, slike: D.map(f => [+f.t.toFixed(2), Math.round(f.s), r1(f.ms), Math.round(f.v / 1000), f.k]) })); }
const { najdaljse, prvi, tezke, lastni, skupaj, vrhovi, ...gl } = izpis;
console.log(JSON.stringify(gl) + '\n najtežje [m, tisoč oglišč, klici] ' + JSON.stringify(tezke) + '\n ' + najdaljse.join('\n ') + (prvi.length ? '\n prvo risanje s senčilom med dirko:\n  ' + prvi.map(x => x.join(' | ')).join('\n  ') : ''));
if (lastni) console.log(' lastni čas:\n  ' + lastni.join('\n  ') + '\n skupaj:\n  ' + skupaj.join('\n  '));
if (vrhovi) { const M = new Map(); for (const [n, vid, sh, ime, mat, r] of vrhovi.L) { const k = ime + ' | ' + mat; const o = M.get(k) || [0, 0, 0, 0]; o[0] += vid ? n : 0; o[1] += sh ? n : 0; o[2]++; o[3] = Math.max(o[3], r); M.set(k, o); } console.log(` najtežja slika t ${vrhovi.t.toFixed(1)} s ${Math.round(vrhovi.s)} m ${Math.round(vrhovi.v / 1000)}k; [v pogledu, senca, predmetov, najdlje m]\n  ` + [...M].sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]).slice(0, 45).map(([k, o]) => `${Math.round(o[0] / 1000)}k ${Math.round(o[1] / 1000)}k ×${o[2]} ${o[3]} m ${k}`).join('\n  ')); }
