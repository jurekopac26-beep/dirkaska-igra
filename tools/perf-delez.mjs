// Delež klicev risanja in oglišč po gradnikih (docs/optimizacija-delez.md, O-3-16): na vsaki progi iz tests/golden/perf.json isto
// merjenje kot tests/browser/perf.test.mjs (844x390, kakovost normal, detajli NIZKA, sence, kamera za avtom, isti seme in šest mest
// na krogu), v najtežjem okvirju (največ klicev) pa vsak klic risanja pripisan predmetu, ki ga je narisal, in predmet svojemu izvoru.
// Igre ne spreminja: izvor ugotovi od zunaj. Pred skripti igre (opts.init) ovije konstruktorje mrež THREE (Mesh, InstancedMesh,
// Points, Line*, Sprite) v Proxy, ki si ob nastanku zapomni sklad klicev (kdo jo je naredil), in renderBufferDirect upodabljalnika
// (vsi prehodi: senčni in prizor), da ve, kateri predmet riše; števca klicev in oglišč WebGL sta ista kot v perf.test.mjs.
// Skupine:
//   avti      mreže avtov (js/render.js: makeCarMesh, makeView, … in vse pod avtom v prizoru)
//   obzorje   nebo in daljni pas (funkcija *Far, far, skyline, horizon, sky; polmer nad 1200 m; sledi kameri; notranja krogla nad
//             300 m) brez delcev, ptic in sijev (Points, Sprite, Birds, Particles, Glows)
//   teren     tla iz world*.js (funkcija valley, terrain, teren, ground, nrTile ali mreža nad 5000 oglišč, širša od 300 m, ploska:
//             višina pod pol širine), brez sledi gum, obrabe, aoWorld in bankin
//   proga     js/tracks/<id>.js in datoteke world-*.js, ki jih uporablja samo ta proga
//   rbring    js/world-rbring.js      chase-bt   js/world-chase-bt*.js
//   ostalo    vse drugo (skupni gradniki world.js, world-gore.js, …; v JSON po datoteki in funkciji)
//   node tools/perf-delez.mjs [id …]         proge po vrsti (brez: vse iz perf.json, najprej z največ klici)
//   PERF_DELEZ_N=20 node tools/perf-delez.mjs  prvih 20 po klicih;  --out <datoteka.json> (privzeto perf-delez.json v trenutni mapi)
//   --dump    še 25 najtežjih predmetov najtežjega okvirja s skladom (za preverjanje pravil)
import fs from 'node:fs';
import path from 'node:path';
import { REPO, serve, launch, openGame, startTrack } from '../tests/browser/lib.mjs';

const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
const OUT = opt('--out') || 'perf-delez.json', DUMP = args.includes('--dump'); if (DUMP) args.splice(args.indexOf('--dump'), 1);
const golden = JSON.parse(fs.readFileSync(path.join(REPO, 'tests', 'golden', 'perf.json'), 'utf8'));
const isTrack = (k) => !/^(newmap|spa101|gneca-|izjema-)/.test(k) && fs.existsSync(path.join(REPO, 'js', 'tracks', k + '.js'));
let ids = args.length ? args : Object.keys(golden).filter(isTrack).sort((a, b) => golden[b].maxCalls - golden[a].maxCalls);
if (process.env.PERF_DELEZ_N) ids = ids.slice(0, +process.env.PERF_DELEZ_N);

// datoteke world-*.js: katere so samo ene proge (ime ali uporaba v eni sami js/tracks/*.js) in katere skupne
const TRACKS = fs.readdirSync(path.join(REPO, 'js', 'tracks')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
const trackSrc = Object.fromEntries(TRACKS.map(t => [t, fs.readFileSync(path.join(REPO, 'js', 'tracks', t + '.js'), 'utf8')]));
const OWN = {};   // datoteka -> id proge, ki ji pripada (samo ena)
for (const f of fs.readdirSync(path.join(REPO, 'js')).filter(f => /^world-.*\.js$/.test(f))) {
  const base = f.slice(6, -3).replace(/-obcestje$|-bt\d*$/, ''), src = fs.readFileSync(path.join(REPO, 'js', f), 'utf8');
  if (/^(rbring|chase-bt)/.test(f.slice(6))) continue;
  let own = TRACKS.filter(t => t === base || base.startsWith(t + '-') || t.startsWith(base));
  if (own.length !== 1) {   // ime ne pove: proge, katerih id datoteka omenja v def.id ali ki jo kličejo
    const m = [...src.matchAll(/(?:id\s*===?\s*|\.id\s*===\s*)['"]([a-z0-9]+)['"]/g)].map(x => x[1]).filter(t => TRACKS.includes(t));
    own = [...new Set(m)];
  }
  if (own.length === 1) OWN[f] = own[0];
}

// cevi: skupna ogrodja (world.js, render.js, …) in ovoji World.build v drugih datotekah (world-sneg.js, …), ki sami ne rišejo
const PLUMB = /^(world|render|perf-mesta|perf-gore|nvbake|game|core|lestvica)\.js|:(World|Object)\.build@/;
const bare = (x) => x.replace(/@\d+$/, '');
const srv = await serve();
const browser = await launch();
const res = {};
try {
  const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2, camShake: 1, camLand: 1, camKerb: 1, camMis: 1, crV: 4 }, { width: 844, height: 390 }, { seed: 12345, init: () => {
    Error.stackTraceLimit = 80;
    const KINDS = ['Mesh', 'InstancedMesh', 'SkinnedMesh', 'Points', 'Line', 'LineSegments', 'LineLoop', 'Sprite'];
    const mark = { construct(T, a, nt) { const o = Reflect.construct(T, a, nt); o.__st = new Error().stack; return o; } };
    const rnd = { construct(T, a, nt) {
      const r = Reflect.construct(T, a, nt), f = r.renderBufferDirect;
      r.renderBufferDirect = function (cam, sc, geo, mat, obj, grp) { const p = window.__cur; window.__cur = obj; try { return f.apply(this, arguments); } finally { window.__cur = p; } };
      return r;
    } };
    let three;
    Object.defineProperty(globalThis, 'THREE', { configurable: true, get: () => three, set(v) {
      three = v;
      for (const k of KINDS.concat(['WebGLRenderer'])) { let c, p; Object.defineProperty(v, k, { configurable: true, enumerable: true, get: () => p, set(x) { c = x; p = new Proxy(x, k === 'WebGLRenderer' ? rnd : mark); } }); }
    } });
  } });
  await page.evaluate(() => {
    window.__gl = { calls: 0, verts: 0, on: false, by: new Map() };
    const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
    const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) {
      const n = count(a); __gl.calls++; __gl.verts += n;
      if (__gl.on) { const o = window.__cur || null, b = __gl.by.get(o) || { c: 0, v: 0 }; b.c++; b.v += n; __gl.by.set(o, b); }
      return f.apply(this, a); }; };
    wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]);
    const O = THREE.Object3D.prototype, cl = O.clone, add = O.add;
    O.clone = function (r) { const c = cl.call(this, r); if (this.__st && !c.__st) c.__st = this.__st; return c; };
    O.add = function (...a) { const st = new Error().stack; for (const c of a) if (c && !c.__sa) c.__sa = st; return add.apply(this, a); };
  });
  for (const id of ids) {
    const t0 = Date.now();
    try { await startTrack(page, id); } catch (e) { console.log(id.padEnd(16), 'ni zagnana:', e.message); continue; }
    const r = await page.evaluate(async (dump) => {
      if (Render.world.landmarkLoad) await Render.world.landmarkLoad;
      const g = window.__game; let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      g.onAction('restart'); g.pause();
      g.race.lch = null; for (const c of g.race.cars) c.lch = null;
      g.race.player.kt = null;
      const P = g.race.player, s = [];
      for (let k = 0; k < 6; k++) {
        const dt = Math.min(30, g.race.track.len / 45 / 6); for (let i = 0; i < dt; i++) g.sim(1, true);
        Render.resetCam(); for (let i = 0; i < 10; i++) Render.frame(1 / 60, 1, P, g.S.camera, {});
        __gl.by = new Map(); __gl.on = true;
        const c0 = __gl.calls, v0 = __gl.verts; Render.frame(1 / 60, 1, P, g.S.camera, {});
        __gl.on = false;
        s.push({ c: __gl.calls - c0, v: __gl.verts - v0, by: summary(__gl.by, P) });
        for (let i = 0; i < 30; i++) g.sim(1 / 60, true);
        Render.scene.visible = false; for (let i = 0; i < 30; i++) Render.frame(1 / 60, 1, g.race.player, g.S.camera, {}); Render.scene.visible = true;
      }
      // en predmet: kaj je, kje je, kdo ga je naredil (sklad brez okvirjev three in tega orodja)
      function summary(by, P) {
        // (avto: predmet ali kateri od njegovih prednikov v prizoru narejen ali dodan v funkcijah avtov v js/render.js)
        const CAR = /at (?:new )?(?:Object\.)?(makeCarMesh|makeView|farBuild|buildParts|remerge|tlView|rdCarGeo|attachRace) /;
        const out = [];
        for (const [o, b] of by) {
          if (!o) { out.push({ c: b.c, v: b.v, st: '', sa: '', car: false }); continue; }
          let car = false, st = o.__st || '', sa = o.__sa || '', q = o, R = 0, H = 0, D = 0, nv = 0;
          for (let p = o; p; p = p.parent) { if (CAR.test(p.__st || '') || CAR.test(p.__sa || '')) car = true; if (!st && p.__st) st = p.__st; if (!sa && p.__sa) sa = p.__sa; }
          const geo = o.geometry;
          if (geo) {
            if (!geo.boundingBox) geo.computeBoundingBox && geo.computeBoundingBox();
            if (!geo.boundingSphere) geo.computeBoundingSphere && geo.computeBoundingSphere();
            o.updateWorldMatrix && o.updateWorldMatrix(true, false);
            const sc = new THREE.Vector3(); o.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), sc);
            const bb = geo.boundingBox, bs = geo.boundingSphere, m = Math.max(sc.x, sc.y, sc.z);
            if (bs) { R = bs.radius * m; const c = bs.center.clone().applyMatrix4(o.matrixWorld); D = Math.hypot(c.x, c.z); }
            if (bb) { H = (bb.max.y - bb.min.y) * sc.y; q = { w: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) * Math.max(sc.x, sc.z) }; }
            nv = geo.attributes && geo.attributes.position ? geo.attributes.position.count : 0;
          }
          out.push({ c: b.c, v: b.v, st, sa, car, R: Math.round(R), D: Math.round(D), H: Math.round(H), W: Math.round(q.w || 0), nv, name: o.name || '', type: o.type,
            follow: !!(o.matrixWorld && Render.camera && Math.hypot(o.matrixWorld.elements[12] - Render.camera.position.x, o.matrixWorld.elements[14] - Render.camera.position.z) < 5 && R > 300),
            back: !!(o.material && o.material.side === 1) });
        }
        return out;
      }
      const best = s.reduce((a, b) => (b.c > a.c || (b.c === a.c && b.v > a.v) ? b : a));
      const bestV = s.reduce((a, b) => (b.v > a.v ? b : a));
      return { calls: Math.round(s.reduce((a, b) => a + b.c, 0) / 6), maxCalls: best.c, kverts: Math.round(s.reduce((a, b) => a + b.v, 0) / 6000), maxKverts: Math.round(bestV.v / 1000),
        bestV: best.v, by: best.by, byV: bestV === best ? null : bestV.by };
    }, DUMP);
    const cls = (by) => classify(by, id);
    const e = { calls: r.calls, maxCalls: r.maxCalls, kverts: r.kverts, maxKverts: r.maxKverts, frameVerts: r.bestV, groups: cls(r.by) };
    if (r.byV) e.groupsV = cls(r.byV);
    res[id] = e;
    const G = e.groups.sum, pc = (x, t) => Math.round(100 * x / t);
    console.log(`${id.padEnd(16)} ${String(r.maxCalls).padStart(3)} klicev ${String(Math.round(r.bestV / 1000)).padStart(4)}k oglišč | ` +
      ['proga', 'rbring', 'chase-bt', 'teren', 'obzorje', 'avti', 'ostalo'].map(k => `${k} ${pc(G[k].c, r.maxCalls)}/${pc(G[k].v, r.bestV)}`).join(' ') + ` | ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    if (DUMP) for (const o of r.by.sort((a, b) => b.v - a.v).slice(0, 25)) console.log('   ', o.c, Math.round(o.v / 1000) + 'k', o.type, o.name, `R${o.R} D${o.D} W${o.W} H${o.H} nv${o.nv}${o.follow ? ' follow' : ''}${o.back ? ' back' : ''}${o.car ? ' car' : ''}`, '|', frames(o.st).slice(0, 4).join(' < '), o.st ? '' : '| add: ' + frames(o.sa).slice(0, 3).join(' < '));
    if (errors.length) { console.log('   napake strani:', errors.splice(0).slice(0, 3).join(' | ')); }
    fs.writeFileSync(OUT, JSON.stringify(res, null, 1) + '\n');
  }
  await ctx.close();
} finally {
  await browser.close(); await srv.close();
}
console.log('zapisano', OUT);

// okvirji sklada: 'datoteka:funkcija@vrstica', brez three, tega orodja in Proxyja
function frames(st) {
  const out = [];
  for (const ln of String(st).split('\n').slice(1)) {
    const m = ln.match(/\/js\/((?:tracks\/|vendor\/)?[^/:]+\.js):(\d+):\d+\)?$/); if (!m || /^vendor\//.test(m[1])) continue;
    const fn = (ln.match(/at (?:new )?(\S+) \(/) || [])[1];
    out.push(m[1] + (fn ? ':' + fn : '') + '@' + m[2]);
  }
  return out;
}
// izvor ene mreže: prvi okvir zunaj cevi; če ga ni, vrstica v World.build (world.js), ki je gradnik naredila, sicer najgloblji okvir
function origin(o) {
  const f = frames(o.st).length ? frames(o.st) : frames(o.sa);
  const own = f.find(x => !PLUMB.test(x));
  if (own) {   // (z vrstico najbolj zunanjega zaporednega okvirja iste datoteke: kateri del graditelja, npr. world-prelaz.js:buildPrelaz@1020)
    const file = own.split(':')[0].replace(/@\d+$/, ''); let j = f.indexOf(own);
    while (j + 1 < f.length && f[j + 1].startsWith(file + ':') && !/\.(ext|build)\b|<computed>/.test(f[j + 1])) j++;
    return { file, fn: bare(own), at: f[j], f };
  }
  const i = f.findIndex(x => /^world\.js:Object\.build@/.test(x));
  if (i > 0) {   // (dva okvirja pod World.build: npr. world.js:finish>terrain; brezimni z vrstico)
    const nm = (x) => (x.match(/^world\.js:([^@]+)@/) || [])[1] || x.replace(/^world\.js:?/, '');
    return { file: 'world.js', fn: 'world.js:' + f.slice(Math.max(0, i - 2), i).reverse().map(nm).join('>'), f };
  }
  const x = f[0] || 'nepripisano';
  return { file: x.split(':')[0].replace(/@\d+$/, ''), fn: bare(x), f };
}
function classify(by, id) {
  const G = {}, sum = {}; for (const k of ['proga', 'rbring', 'chase-bt', 'teren', 'obzorje', 'avti', 'ostalo']) sum[k] = { c: 0, v: 0 };
  const det = {};   // skupina -> datoteka/funkcija -> {c, v}
  for (const o of by) {
    const { file, fn, at, f } = origin(o);
    let k;
    if (o.car) k = 'avti';
    else if (/^world-rbring\.js/.test(file)) k = 'rbring';
    else if (/^world-chase-bt/.test(file)) k = 'chase-bt';
    else if (file === 'tracks/' + id + '.js' || OWN[file] === id) k = 'proga';
    else if (/[a-z]Far$|:(far|skyline|horizon|sky)/i.test(fn) || (o.type !== 'Points' && o.type !== 'Sprite' && !/:(Birds|Particles|Glows)$/.test(fn) && (o.R > 1200 || o.follow || (o.back && o.R > 300)))) k = 'obzorje';
    else if (/:(valley|terrain|teren|ground|nrTile)/i.test(fn) || (o.type === 'Mesh' && o.nv > 5000 && o.W > 300 && o.H < o.W / 2 && /^world/.test(file) && !/tyreMarks|roadWear|aoWorld|verge|rubber/.test(fn))) k = 'teren';
    else k = 'ostalo';
    sum[k].c += o.c; sum[k].v += o.v;
    const key = at && at !== fn ? fn + ' ' + at.replace(/^.*@/, '@') : fn; det[k] = det[k] || {}; const d = det[k][key] = det[k][key] || { c: 0, v: 0, n: 0 }; d.c += o.c; d.v += o.v; d.n++;
  }
  for (const k in det) G[k] = Object.entries(det[k]).sort((a, b) => b[1].c - a[1].c || b[1].v - a[1].v).slice(0, 12).map(([fn, d]) => ({ fn, ...d }));
  return { sum, det: G };
}
