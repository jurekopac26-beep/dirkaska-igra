// Koliko stane prah in makadam pri veliki sliki (K1590, #2406): resnična dirka 8 avtov, nastavitve namizja, 1900x900, kamera za avtom.
// 1. polnjenje: vsako sličico dirke (60 na s, risanje izklopljeno) koliko zaslonov pokrijejo oblački (Render.fxStats().fill): povprečje, p99, največ;
// 2. čas: na M mestih ista slika v različicah z vsem | brez prahu | brez snovi makadama | brez obojega. gpu = čakanje na dokončano sliko
//    (v oblaku programski WebGL: samo za primerjavo različic, ne ms igralčeve kartice). Ena stran naenkrat, nič drugega ob njej.
//   node tools/polnjenje-prah.mjs --proge=tapini,zurich,ouninpohja [--sek=30] [--mest=12] [--platno=1900x900] [--slike=mapa] [--profil] [--sence-msaa] [--sence-prej] [--brez-casa] [--js='koda pred dirko'] [--izhod=pot.json]
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame, startTrack } from '../tests/browser/lib.mjs';
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; }, ima = (k) => process.argv.includes('--' + k);
const SEK = +arg('sek', 30), M = ima('brez-casa') ? 0 : +arg('mest', 12), SLIKE = arg('slike', ''), IZHOD = arg('izhod', ''), JS = arg('js', '');
const [W, H] = arg('platno', '1900x900').split('x').map(Number);
const srv = await serve(), browser = await launch(), vse = {};
try {
  for (const id of arg('proge', 'tapini,zurich,ouninpohja').split(',')) {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', detail: 'high', shadows: 1, camera: 'chase', zoom: 1.4, carDet: 'high', camShake: 0, rivals: 7 }, { width: 480, height: 270 }, { seed: 12345 });
    page.on('console', m => { if (/uShSoft/.test(m.text())) console.error(m.text()); }); const t0 = Date.now(); await startTrack(page, id);
    await page.waitForFunction(() => __game.phase !== 'loading', null, { timeout: 180000, polling: 100 });
    await page.evaluate(() => { __game.pause(); window.requestAnimationFrame = () => 0; });   // (odslej samo naše sličice)
    await page.setViewportSize({ width: W, height: H }); await page.waitForTimeout(500); console.error(id, 'naloženo', Date.now() - t0, 'ms');
    const r = await page.evaluate(async ([SEK, M, SL, PROF, JS, GLOB, AB]) => { let razlika = null; if (AB) AB = {};
      if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
      const g = window.__game, cv = document.querySelector('canvas'), gl = cv.getContext('webgl2'), px = new Uint8Array(4), fb = gl.createFramebuffer(), rb1 = gl.createRenderbuffer();
      { const a = gl.getParameter(gl.RENDERBUFFER_BINDING), b = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindRenderbuffer(gl.RENDERBUFFER, rb1); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, 1, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb1); gl.bindRenderbuffer(gl.RENDERBUFFER, a); gl.bindFramebuffer(gl.FRAMEBUFFER, b); }
      const fin = () => { const b = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, b); };   // (svoj 1x1 cilj: iz večvzorčnega se ne da brati)
      let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      if (JS) new Function('g', 'Render', JS)(g, Render);
      g.onAction('restart'); g.pause(); g.race.lch = null; for (const c of g.race.cars) c.lch = null;
      const P = g.race.player; let RR = null; const s0 = Render.scene.onBeforeRender; Render.scene.onBeforeRender = (q) => { RR = q; };
      const fr = (dt) => { const t = performance.now(); Render.frame(dt, 1, P, g.S.camera, {}); const u = performance.now(); fin(); return [u - t, performance.now() - u]; };
      Render.resetCam(); fr(1 / 60); Render.scene.onBeforeRender = s0;
      let prah = null; Render.scene.traverse(o => { if (o.isPoints && o.renderOrder === 5 && o.geometry.attributes.pinfo) prah = o; });
      const mak = new Map(); Render.scene.traverse(o => { const m = o.material; if (m && !Array.isArray(m) && m.userData && m.userData.ceProd) mak.set(o, m); });
      const navadna = new Map(); for (const m of new Set(mak.values())) navadna.set(m, new THREE.MeshPhongMaterial({ map: m.map, color: m.color, vertexColors: true, shininess: 0, side: m.side, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits }));
      const V = { vse: [1, 1], brezPrahu: [0, 1], brezMakadama: [1, 0], brezObojega: [0, 0] }, set = ([p, k]) => { prah.visible = !!p; for (const [o, m] of mak) o.material = k ? m : navadna.get(m); };
      const rr = RR.render, brez = (s, c) => { if (c && c.updateMatrixWorld) c.updateMatrixWorld(); }, F = [], cas = {}, prof = {}, slike = [], N = Math.round(SEK * 60), korak = M ? Math.floor(N / M) : 0; for (const v in V) cas[v] = [];
      const profil = () => { const rb = RR.renderBufferDirect, sm = RR.shadowMap, r0 = sm.render; let sen = 0; sm.render = function (...a) { sen = 1; try { return r0.apply(this, a); } finally { sen = 0; } };
        RR.renderBufferDirect = function (c, s, ge, m, o, gr) { fin(); const t = performance.now(); rb.call(this, c, s, ge, m, o, gr); fin(); const d = performance.now() - t; let q = o; while (q && !q.name) q = q.parent;
          const k = (sen ? 's|' : 'g|') + (o === prah ? 'PRAH' : mak.has(o) ? 'MAKADAM' : String(m.customProgramCacheKey()).replace(/function[^|]*/, 'f').slice(0, 60)) + '|' + m.type.replace('Mesh', '').replace('Material', '') + '|' + (q ? q.name : '') + (m.transparent ? '|T' : ''), e = prof[k] || (prof[k] = [0, 0]); e[0] += d; e[1]++; };
        fr(0); RR.renderBufferDirect = rb; sm.render = r0; };
      for (let i = 1; i <= N; i++) {
        g.sim(1 / 60, true); RR.render = brez; Render.frame(1 / 60, 1, P, g.S.camera, {}); const q = Render.fxStats(); F.push([q.fill, q.alive, q.total]); RR.render = rr;
        if (korak && i % korak === 0) {
          if (i === korak && !AB) for (const v in V) { set(V[v]); fr(0); }
          if (!AB) for (const v in V) { set(V[v]); fr(0); const a = [fr(0), fr(0), fr(0)].sort((x, y) => x[0] + x[1] - y[0] - y[1])[1]; cas[v].push(a); }
          set(V.vse); if (GLOB) {   // (ista slika z enim pogledom v karto senc in brez večvzorčnega glajenja: koliko staneta)
            const T0 = RR.shadowMap.type, nov = () => Render.scene.traverse(o => { for (const m of [].concat(o.material || [])) m.needsUpdate = true; }), tri = (v) => { fr(0); fr(0); (cas[v] ||= []).push([fr(0), fr(0), fr(0)].sort((x, y) => x[0] + x[1] - y[0] - y[1])[1]); };
            RR.shadowMap.type = THREE.BasicShadowMap; nov(); tri('sencaEnPogled'); RR.shadowMap.type = T0; nov(); fr(0);
            let rt = null; const q = RR.setRenderTarget; RR.setRenderTarget = function (t, ...a) { if (t && t.isWebGLMultisampleRenderTarget) rt = t; return q.call(this, t, ...a); }; fr(0); RR.setRenderTarget = q;
            if (rt) { const n = rt.samples; rt.samples = 0; rt.dispose(); tri('brezMSAA'); rt.samples = n; rt.dispose(); fr(0); }
          }
          if (AB) {   // (ista slika, izmenično: s cenejšimi sencami K1590 in s prejšnjimi, 6 parov)
            const c6 = World.cesta.sence6, mt = new Set(); Render.scene.traverse(o => { for (const m of [].concat(o.material || [])) if (m.isMeshLambertMaterial || m.isMeshPhongMaterial) mt.add(m); });
            const nast = (st) => { World.cesta.sence6 = st ? (sh) => sh : c6; for (const m of mt) { if (!m.abB) { m.abB = m.onBeforeCompile; m.abD = m.defines; const b = m.abB, kl = m.customProgramCacheKey(); m.customProgramCacheKey = () => kl + (m.abS ? '|prej' : ''); m.onBeforeCompile = function (sh, r) { b.call(m, sh, r); if (m.abS && /tapiniSonce\|list/.test(kl)) sh.fragmentShader = sh.fragmentShader.replace('#define TP_ENA\n', ''); }; } m.abS = st; m.needsUpdate = true; } };
            for (let k = 0; k < 6; k++) for (const st of k & 1 ? [0, 1] : [1, 0]) { nast(st); fr(0); fr(0); (cas[st ? 'sencePrej' : 'sencePotem'] ||= []).push(fr(0), fr(0)); if (!k) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'); fr(0); x.drawImage(cv, 0, 0); AB[st] = x.getImageData(0, 0, c.width, c.height).data; if (SL) slike.push([i + (st ? '-prej' : '-potem'), 0, c.toDataURL('image/jpeg', 0.92)]); } }
            { let v = 0, n = 0; for (let q = 0; q < AB[0].length; q++) { const e = Math.abs(AB[0][q] - AB[1][q]); v += e; if (e > 12) n++; } (razlika ||= []).push([+(v / AB[0].length).toFixed(3), +(100 * n / AB[0].length).toFixed(3)]); }
            nast(0); fr(0); let us = null; Render.scene.traverse(o => { const q = o.material && RR.properties.get(o.material); if (q && q.uniforms && q.uniforms.uShSoft) us = q.uniforms.uShSoft.value; }); console.log('uShSoft', us);
          }
          if (PROF) profil(); if (SL) { fr(0); slike.push([i, Math.round(P.s || 0), cv.toDataURL('image/jpeg', 0.9)]); }
        }
      }
      const st = (a) => { const s = [...a].sort((x, y) => x - y), z = (n) => Math.round(n * 100) / 100; return { povp: z(a.reduce((x, y) => x + y, 0) / a.length), med: z(s[s.length >> 1]), p99: z(s[Math.min(s.length - 1, Math.ceil(s.length * 0.99) - 1)]), max: z(s[s.length - 1]) }; };
      const o = { proga: g.race.track.def.id, avti: g.race.cars.length, platno: [cv.width, cv.height], makadamMrez: mak.size, fill: st(F.map(x => x[0])), zivih: st(F.map(x => x[1])), oddanih: F[F.length - 1][2], cas: {} };
      for (const v in cas) if (cas[v].length) o.cas[v] = { vse: st(cas[v].map(x => x[0] + x[1])), cpu: st(cas[v].map(x => x[0])) };
      if (razlika) o.razlika = razlika;   // ([povprečna razlika barve 0..255, odstotek točk z razliko nad 12])
      if (PROF) o.prof = Object.entries(prof).sort((a, b) => b[1][0] - a[1][0]).slice(0, 16).map(([k, e]) => [k, +(e[0] / M).toFixed(1), +(e[1] / M).toFixed(1)]);
      return { o, slike };
    }, [SEK, M, !!SLIKE, ima('profil'), JS, ima('sence-msaa'), ima('sence-prej')]);
    if (SLIKE) { fs.mkdirSync(SLIKE, { recursive: true }); for (const [i, , d] of r.slike) fs.writeFileSync(path.join(SLIKE, `${id}-${i}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
    const { prof, ...o } = r.o; console.log(JSON.stringify(o)); if (prof) for (const p of prof) console.log('  ' + String(p[1]).padStart(7) + ' ms ' + p[2] + '×  ' + p[0]);
    if (errors.length) console.log('NAPAKE: ' + errors.slice(0, 3).join(' | ')); vse[id] = r.o; await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
if (IZHOD) fs.writeFileSync(path.resolve(REPO, IZHOD), JSON.stringify(vse, null, 1));
