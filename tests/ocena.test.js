// Ocena v Google Play (js/ocena.js; I19, odločitev O-1-3, docs/android.md): brez brskalnika, z namišljenim oknom, ovojem Capacitor in uro:
// 1. v brskalniku (brez ovoja) in v ovoju brez vtičnika InAppReview: nič, nobenega klica
// 2. v aplikaciji: po zmagi ali izboljšanem rekordu okno šele, ko se pokaže zaslon z rezultati (in ga igralec ne zapre prej); brez razloga nič
// 3. največ enkrat v 30 dneh (tudi čez ponovni zagon: ključ v localStorage); po 30 dneh spet
// 4. js/game.js pokliče Ocena.morda na koncu dirke, kronometra in kvalifikacij (samo zmaga ali rekord, ki izboljša prejšnjega)
//   node tests/ocena.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'js', 'ocena.js'), 'utf8');
let bad = 0;
const check = (name, ok, detail) => { if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const DAY = 864e5;

function svet({ cap = true, plugin = true, store = new Map(), now = Date.UTC(2026, 11, 20) } = {}) {
  const timers = [], klici = [], obs = [];
  const cls = new Set();
  const res = { classList: { contains: c => cls.has(c) } };
  const show = (on) => { if (on) cls.add('show'); else cls.delete('show'); obs.forEach(f => f()); };
  const clock = { t: now };
  const Dat = class extends Date { static now() { return clock.t; } };
  const win = {
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) },
    document: { readyState: 'complete', getElementById: id => (id === 's-results' ? res : null), addEventListener() { } },
    MutationObserver: class { constructor(f) { this.f = f; } observe() { obs.push(this.f); } },
    setTimeout: (f, ms) => { timers.push({ f, at: clock.t + ms }); return timers.length; },
    clearTimeout: (i) => { if (timers[i - 1]) timers[i - 1].f = null; },
    Date: Dat, Promise, location: { origin: 'https://primer.test', pathname: '/igra/index.html' },
  };
  if (cap) win.Capacitor = { isNativePlatform: () => true, PluginHeaders: plugin ? [{ name: 'InAppReview', methods: [] }] : [], nativePromise: (p, m) => { klici.push(p + '.' + m); return Promise.resolve(); } };
  win.window = win;
  vm.runInNewContext(SRC, win);
  const teci = (ms) => { clock.t += ms; for (const t of timers) if (t.f && t.at <= clock.t) { const f = t.f; t.f = null; f(); } };
  return { O: win.Ocena, show, teci, klici, store, clock };
}

// 1
{ const w = svet({ cap: false }); check('brskalnik: morda vrne false', w.O.morda('zmaga') === false && w.O.nativna === false); w.show(true); w.teci(5000); check('brskalnik: nobenega klica', w.klici.length === 0); }
{ const w = svet({ plugin: false }); w.O.morda('zmaga'); w.show(true); w.teci(5000); check('ovoj brez vtičnika: nobenega klica', w.klici.length === 0); }
// 2
{ const w = svet(); check('aplikacija: zmaga čaka na rezultate', w.O.morda('zmaga') === true); w.teci(5000); check('pred rezultati nič', w.klici.length === 0);
  w.show(true); w.teci(500); check('ne takoj ob prikazu', w.klici.length === 0); w.teci(1000); check('ob rezultatih en klic InAppReview.requestReview', w.klici.join() === 'InAppReview.requestReview', w.klici.join()); }
{ const w = svet(); w.O.morda('rekord'); w.show(true); w.teci(300); w.show(false); w.teci(5000); check('rezultati zaprti pred zamikom: nič', w.klici.length === 0); }
{ const w = svet(); w.O.morda(null); w.show(true); w.teci(5000); check('brez razloga (poraz, prvi čas): nič', w.klici.length === 0); }
{ const w = svet(); w.O.morda('zmaga'); w.O.morda(null); w.show(true); w.teci(5000); check('nov konec brez razloga prekliče čakanje', w.klici.length === 0); }
// 3
{ const store = new Map(), t0 = Date.UTC(2026, 11, 20);
  let w = svet({ store, now: t0 }); w.O.morda('zmaga'); w.show(true); w.teci(2000);
  w = svet({ store, now: t0 + 29 * DAY }); check('v 30 dneh (po ponovnem zagonu): morda vrne false', w.O.morda('zmaga') === false); w.show(true); w.teci(2000);
  w.show(false); w.show(true); w.teci(2000); check('v 30 dneh: nobenega klica', w.klici.length === 0);
  w = svet({ store, now: t0 + 30 * DAY + 5000 }); w.O.morda('rekord'); w.show(true); w.teci(2000); check('po 30 dneh spet', w.klici.length === 1); }
{ const w = svet({ store: new Map([['rra-ocena', 'x']]) }); w.O.morda('zmaga'); w.show(true); w.teci(2000); check('pokvarjen ključ: kot da ga ni', w.klici.length === 1); }
// 4
{ const g = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
  const n = (g.match(/Ocena\.morda\(/g) || []).length;
  check('game.js: trije klici (dirka, kronometer, kvalifikacije)', n === 3, String(n));
  check('dirka: zmaga brez odstopa in tekmecev, rekord samo čez prejšnjega', /Ocena\.morda\(pos === 1 && !out && !alone \? 'zmaga' : newRec && hadRec \? 'rekord' : null\)/.test(g));
  check('kronometer: osebni rekord čez prejšnjega', /Ocena\.morda\(r\.newPB && r\.prev \? 'rekord' : null\)/.test(g));
  check('kvalifikacije: rekord proge čez prejšnjega', /Ocena\.morda\(Q\.newRec && Q\.hadRec \? 'rekord' : null\)/.test(g));
  const ix = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  check('index.html naloži js/ocena.js pred js/game.js', ix.indexOf('js/ocena.js') > 0 && ix.indexOf('js/ocena.js') < ix.indexOf('js/game.js')); }

// 5 povezave za prijatelje
check('brskalnik: naslov strani', svet({ cap: false }).O.naslov() === 'https://primer.test/igra/index.html');
check('aplikacija: javna spletna igra', /^https:\/\/[\w.-]+\/[\w-]+\/$/.test(svet().O.naslov()), svet().O.naslov());
{ const g = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
  for (const h of ['duh', 'izziv', 'lestvica']) check(`game.js: #${h}= prek Ocena.naslov()`, g.includes(`(window.Ocena ? Ocena.naslov() : location.origin + location.pathname) + '#${h}='`));
  check('game.js: nobene povezave z location.origin mimo naslov()', !/[^:] location\.origin \+ location\.pathname \+ '#/.test(g)); }

console.log(bad ? `\n${bad} FAIL` : '\nall OK');
process.exit(bad ? 1 : 0);
