// The garage's detailed models, the contract of docs/garaza-detajl.md (no browser: three.js r128 and js/garaza-detajl/*.js in a vm).
// For every car of the game (js/cars, Core.MODELS): its file js/garaza-detajl/<id>.js and its line on the list, GarazaDetajl['<id>'] registers
// itself and returns an Object3D, the budget by quality (high: 120 draw calls, 400 thousand vertices; low: 60, 150 thousand), every mesh with a
// part (not a wheel's) carries a userData.cona of the five, no black or very dark body colour. A car that has none yet is only a warning
// (»manjka«, not a failure) until the groups P53–P58 and P71–P75 finish; a car that has a file must pass all of it.
// The low quality: never heavier than the high one, and the garage in a swap (two cars stand at once) within GARAZA_NIZKA with the two heaviest.
// A doubled id is a warning: twice on the list, a file that registers another car's id, the same car made differently on two group branches
// (origin/garaza/detajl-*, only where git has them: not in a shallow CI checkout).
//   node tests/garaza-detajl-pogodba.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore } = require('./lib/core.js');

const ROOT = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const BUDGET = { visoka: { klici: 120, oglisca: 400000 }, nizka: { klici: 60, oglisca: 150000 } };
const CONE = ['spredaj', 'zadaj', 'levo', 'desno', 'streha'];
const GARAZA_NIZKA = { klici: 120, oglisca: 300000 };   // a swap at the low quality costs no more calls than one car at the high one
const TMA = 0.12;   // the same limit as tests/browser/garaza-detajl.test.mjs: the strongest channel under it = black or very dark

let bad = 0, n = 0, warn = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`); };
const manjka = (id, why) => { warn++; console.log(`WARN ${id}: manjka (${why})`); };

const Core = loadCore();
const win = { Core, console, location: { search: '' }, document: { createElement: () => ({}), head: { appendChild() {} } } };
const ctx = vm.createContext(win); win.window = win;
vm.runInContext(read('js/vendor/three.r128.min.js'), ctx, { filename: 'three.r128.min.js' });
// as on the page: the car files define the global VEHICLE_DEFS (a car's look), which the detailed models read for ctx.car from Core.MODELS
for (const f of [...read('index.html').matchAll(/<script\b[^>]*\bsrc="(js\/cars\/[^"?#]+)/g)].map(m => m[1])) vm.runInContext(read(f), ctx, { filename: f });
vm.runInContext(read('js/garaza-detajl/osnova.js'), ctx, { filename: 'osnova.js' });
vm.runInContext(read('js/garaza-detajl/seznam.js'), ctx, { filename: 'seznam.js' });
const THREE = win.THREE, SEZNAM = win.GarazaSeznam, OS = win.GarazaOsnova;
check('the base loads (GarazaOsnova, three.js, the list)', !!(THREE && OS && Array.isArray(SEZNAM)));
check('the base knows the same five zones', JSON.stringify(OS.CONE) === JSON.stringify(CONE), JSON.stringify(OS.CONE));

const ids = Core.MODELS.map(m => m.id);
const fileOf = (id) => path.join(ROOT, 'js/garaza-detajl', id + '.js');
const skupaj = fs.readdirSync(path.join(ROOT, 'js/garaza-detajl')).filter(f => f.endsWith('.js') && !['seznam.js', 'osnova.js'].includes(f)).map(f => f.slice(0, -3));
check('every detailed file is of a car of the game and on the list, and the list has only files', skupaj.every(i => ids.includes(i)) && skupaj.slice().sort().join() === SEZNAM.slice().sort().join(), skupaj.join() + ' | ' + SEZNAM.join());

const opozori = (t) => { console.log('WARN ' + t); };
const dvojni = SEZNAM.filter((i, k) => SEZNAM.indexOf(i) !== k);
if (dvojni.length) opozori('podvojen id v seznam.js: ' + [...new Set(dvojni)].join(', '));
// the group branches: the same car's file on two of them with a different content (a branch and its continuation -2 are one group)
(() => {
  const git = (...a) => { try { return require('child_process').execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return ''; } };
  const kje = {};   // id -> { blob: [groups] }
  for (const ref of git('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin/garaza/detajl-*').split('\n').filter(Boolean)) {
    const sk = ref.replace(/^origin\/garaza\/detajl-/, '').replace(/-\d+$/, ''); if (sk === 'osnova' || sk === 'test-pogodbe') continue;
    for (const l of git('ls-tree', ref, 'js/garaza-detajl/').split('\n')) { const m = /^\d+ blob ([0-9a-f]+)\tjs\/garaza-detajl\/(.+)\.js$/.exec(l); if (!m || m[2] === 'osnova' || m[2] === 'seznam') continue;
      const b = (kje[m[2]] = kje[m[2]] || {}); (b[m[1]] = b[m[1]] || new Set()).add(sk); }
  }
  for (const id of Object.keys(kje).sort()) { const v = Object.values(kje[id]).map(x => [...x]);
    // the branch that made the car's file differs from the copies the others only carry: a doubled id when two groups each have their own
    const svoje = v.filter(g => g.length === 1).map(g => g[0]); if (v.length > 1 && new Set(svoje).size > 1) opozori(id + ': podvojen id med skupinskimi vejami (' + [...new Set(svoje)].sort().join(', ') + ')'); }
})();

const stev = {};
const dark = (G) => { const out = []; G.traverse(o => { if (!o.isMesh) return; for (const M of [].concat(o.material)) { const k = M && M.color; if (k && Math.max(k.r, k.g, k.b) < TMA) out.push(o.name + ':' + M.color.getHexString()); } }); return out; };
const stej = (G) => { let klici = 0, oglisca = 0; G.traverse(o => { if (o.isMesh || o.isLine) { klici++; oglisca += o.geometry.attributes.position.count; } }); return { klici, oglisca }; };

for (const id of ids) {
  if (!fs.existsSync(fileOf(id))) { manjka(id, 'no file js/garaza-detajl/' + id + '.js'); continue; }
  if (!SEZNAM.includes(id)) { manjka(id, 'file without a line in seznam.js'); continue; }
  const prej = Object.assign({}, win.GarazaDetajl);
  try { vm.runInContext(read('js/garaza-detajl/' + id + '.js'), ctx, { filename: id + '.js' }); } catch (e) { check(id + ': the file loads', false, e.message); continue; }
  const tuj = Object.keys(win.GarazaDetajl || {}).filter(k => k !== id && win.GarazaDetajl[k] !== prej[k]);
  if (tuj.length) opozori(id + '.js: registers another id (podvojen id): ' + tuj.join(', '));
  const fn = win.GarazaDetajl && win.GarazaDetajl[id];
  check(id + ': GarazaDetajl[\'' + id + '\'] is a function', typeof fn === 'function');
  if (typeof fn !== 'function') continue;
  const car = Core.MODELS.find(m => m.id === id);
  for (const kak of ['visoka', 'nizka']) {
    let G = null, err = '';
    try { G = fn(THREE, { car, skoda: null, kakovost: kak }); } catch (e) { err = e.message; }
    check(id + ' (' + kak + '): returns an Object3D', !!(G && G.isObject3D), err);
    if (!G || !G.isObject3D) continue;
    const s = stej(G), B = BUDGET[kak];
    check(id + ' (' + kak + '): within the budget ' + B.klici + ' calls, ' + B.oglisca + ' vertices', s.klici <= B.klici && s.oglisca <= B.oglisca, JSON.stringify(s));
    (stev[id] = stev[id] || {})[kak] = s;
    if (kak === 'nizka' && stev[id].visoka) check(id + ' (nizka): not heavier than visoka', s.klici <= stev[id].visoka.klici && s.oglisca <= stev[id].visoka.oglisca, JSON.stringify(stev[id]));
    check(id + ' (' + kak + '): no black or very dark colour', dark(G).length === 0, dark(G).join());
    if (kak === 'visoka') {
      const slabi = []; let deli = 0;
      G.traverse(o => { if (!o.isMesh) return; const d = o.userData.del, c = o.userData.cona, kolo = /^kolo-[0-3]$/.test(d || '');
        if (d && !kolo) deli++;
        if (c != null && CONE.indexOf(c) < 0) slabi.push(o.name + ' cona=' + c);
        if (d && !kolo && CONE.indexOf(c) < 0) slabi.push(o.name + ' (' + d + ') without a zone'); });
      check(id + ': the parts that can be damaged carry userData.cona of the five', slabi.length === 0 && deli > 0, slabi.join('; ') || (deli ? '' : 'no part with userData.del'));
      // a part name outside the contract (GarazaOsnova.DEL, glass, lamps, wheels) never goes missing with skoda.lost: a warning only, the group branches still carry such names
      const tuji = new Set(); G.traverse(o => { const d = o.isMesh && o.userData.del; if (d && !/^kolo-[0-3]$|^steklo-(spredaj|zadaj|levo|desno)$|^luc-(spredaj|zadaj)-(levo|desno)$/.test(d) && !(OS.DEL && d in OS.DEL)) tuji.add(d); });
      if (tuji.size) console.log(`WARN ${id}: del outside GarazaOsnova.DEL: ${[...tuji].join(', ')}`);
    }
  }
}
// the garage in a swap: the old car and the new one stand at once, the worst case is the two heaviest
const nizke = Object.keys(stev).filter(i => stev[i].nizka).map(i => stev[i].nizka);
if (nizke.length) { const dva = (k) => nizke.map(x => x[k]).sort((a, b) => b - a).slice(0, 2).reduce((a, b) => a + b, 0), g = { klici: dva('klici'), oglisca: dva('oglisca') };
  check('nizka: the garage in a swap (the two heaviest of ' + nizke.length + ') within ' + GARAZA_NIZKA.klici + ' calls, ' + GARAZA_NIZKA.oglisca + ' vertices', g.klici <= GARAZA_NIZKA.klici && g.oglisca <= GARAZA_NIZKA.oglisca, JSON.stringify(g)); }
console.log(`\n${n - bad}/${n} OK` + (warn ? `, ${warn} cars manjka (warning)` : ''));
process.exit(bad ? 1 : 0);
