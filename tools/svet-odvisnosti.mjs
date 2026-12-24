#!/usr/bin/env node
// Odvisnosti svetov (I17, korak 5, docs/hitro-nalaganje.md): iz kode js/world-*.js izračuna, katere datoteke sveta rabi vsaka proga
// (imena, ki jih datoteka vzame iz World.api ob nalaganju, `const { … } = API`, ali ob gradnji, `API.<ime>`, in datoteka, ki jih tja
// postavi: `Object.assign(API, { … })`, `Object.defineProperties(API, { … })`), in katere so lahko lene: graditelji, ki jih rabijo
// samo prave proge (ne testne, ne proge na odločanju, ne zamrznjene, CLAUDE.md »Testne proge«) in jih ne rabi nobena datoteka ob zagonu.
// Lena ne sme biti datoteka, ki ji na strani sledi datoteka z isto kljuko, naložena pred njo (orderFaults: vrstni red ovijanja).
//   node tools/svet-odvisnosti.mjs            izpis: lene datoteke, ob zagonu, odvisnosti vsake prave proge
//   node tools/svet-odvisnosti.mjs --json     isto kot JSON (manifest, ki ga bere test)
//   node tools/svet-odvisnosti.mjs --write    zapiše lene povezave v index.html (--check: samo preveri)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// zamrznjene proge (CLAUDE.md): testne s seznama, `test`/`pending` v datoteki, in že zamrznjene pred oznako
const FROZEN_EXTRA = ['suzuka', 'iroha', 'medvode'];
// stanje, ki ga graditelj postavi med svojo gradnjo in ga drugi bere samo, če je za isto progo (API.caBank: B.T === T), ali skupna
// zastavica: ni odvisnost nalaganja
const SOFT = ['caBank', 'VRS', 'ROCK_SMOOTH', 'rbLook', 'flags'];
// imena predmeta World iz js/world.js (vedno naložen): ključi njegovega `return { build, … }`
let WORLD_OWN = [];

// datoteke svetov v vrstnem redu index.html (podatki js/data/<x>.js gredo z js/world-<x>.js)
export function worldFiles(html = rd('index.html')) {
  // (also js/world-<ime>-<dodatek>.js: ob progi, chase-bt…, dolina-bt, ki ob nalaganju ovijejo kljuke drugih svetov)
  const re = /<(?:script\b[^>]*\bsrc|link\b[^>]*\bdata-svet="[^"]*"[^>]*\bhref)="(js\/(?:world-[a-z0-9]+(?:-[a-z0-9]+)*|data\/[a-z0-9]+)\.js)[^"]*"/g;
  const out = [];
  for (const m of html.matchAll(re)) if (!out.includes(m[1])) out.push(m[1]);
  return out;
}

// imena, ki jih del kode da v World.api: ključi predmeta za Object.assign(API, {…}) in Object.defineProperties(API, {…})
function objKeys(src, at) {
  let i = src.indexOf('{', at), d = 0; const s = i; const keys = [];
  for (; i < src.length; i++) { const c = src[i]; if (c === '{' || c === '(' || c === '[') d++; else if (c === '}' || c === ')' || c === ']') { d--; if (!d) break; } }
  const body = src.slice(s + 1, i).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
  let depth = 0, tok = '';
  for (const c of body + ',') {
    if ('{(['.includes(c)) depth++;
    else if ('})]'.includes(c)) depth--;
    else if (c === ',' && !depth) { const k = tok.trim().match(/^([A-Za-z_$][\w$]*)/); if (k) keys.push(k[1]); tok = ''; continue; }
    if (!depth && !'})]'.includes(c)) tok += c;
  }
  return keys;
}

export function analyse(html) {
  { const w = rd('js/world.js'), at = w.lastIndexOf('return { build,'); WORLD_OWN = at >= 0 ? objKeys(w, at) : []; }
  const files = worldFiles(html);
  const provides = {}, uses = {}, themes = {}, dataOf = {};
  const srcOf = {};
  for (const f of files) {
    const src = srcOf[f] = rd(f);
    const p = new Set();
    for (const m of src.matchAll(/Object\.assign\(\s*(?:World\.)?API\s*,/g)) objKeys(src, m.index + m[0].length).forEach(k => p.add(k));
    for (const m of src.matchAll(/Object\.defineProperties\(\s*(?:World\.)?API\s*,/g)) objKeys(src, m.index + m[0].length).forEach(k => p.add(k));
    for (const m of src.matchAll(/\b(?:API|World\.api)\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) if (!SOFT.includes(m[1])) p.add(m[1]);
    for (const m of src.matchAll(/\bWorld\.([a-z][\w$]*)\s*=(?!=)/g)) if (!WORLD_OWN.includes(m[1])) p.add('World.' + m[1]);
    provides[f] = p;
    const u = new Set();
    for (const m of src.matchAll(/const\s*\{([^}]*)\}\s*=\s*(?:World\.api|API)\s*;/g))
      for (const part of m[1].split(',')) { const k = part.trim().match(/^([A-Za-z_$][\w$]*)/); if (k) u.add(k[1]); }
    for (const m of src.matchAll(/\b(?:API|World\.api)\.([A-Za-z_$][\w$]*)/g)) u.add(m[1]);
    for (const m of src.matchAll(/\bWorld\.([a-z][\w$]*)/g)) if (!WORLD_OWN.includes(m[1])) u.add('World.' + m[1]);
    uses[f] = u;
    const th = new Set();
    for (const m of src.matchAll(/World\.ext\.([a-z0-9_]+)\s*=/g)) th.add(m[1]);
    if (/World\.ext\[th\]\s*=/.test(src)) {   // (prelaz: eden graditelj za vse prelaze PL_LOOK)
      const at = src.indexOf('const PL_LOOK = {');
      if (at >= 0) objKeys(src, at).forEach(k => th.add(k));
    }
    for (const t of th) themes[t] = f;
    const dm = f.match(/^js\/data\/([a-z0-9]+)\.js$/);
    if (dm) dataOf['js/world-' + dm[1] + '.js'] = f;
  }
  // ime → datoteka, ki ga postavi (prva po vrsti; world.js je vedno naložen, njegova imena niso odvisnost)
  const worldSrc = rd('js/world.js');
  const core = new Set(); const am = worldSrc.indexOf('const API = {'); if (am >= 0) objKeys(worldSrc, am).forEach(k => core.add(k));
  for (const m of worldSrc.matchAll(/Object\.(?:assign|defineProperties)\(\s*API\s*,/g)) objKeys(worldSrc, m.index + m[0].length).forEach(k => core.add(k));
  const owner = {};
  for (const f of files) for (const k of provides[f]) if (!core.has(k) && !(k in owner)) owner[k] = f;
  // ovite kljuke (ob nalaganju): datoteka, ki bere API.rbLook (videz skupnega graditelja, ki ga mnoge datoteke ob zagonu ovijejo: rbLook.<id>.extra),
  // rabi vse, ki ga postavijo; datoteka, ki bere World.ext.<tema> ali World.ext[…] z imeni tem v narekovajih (js/world-dolina-bt.js IDS),
  // rabi graditelje teh tem — sicer bi ovila prazno in svet bi bil drugačen kot ob zagonu
  const rbProv = files.filter(f => /\brbLook\s*=\s*Object\.assign\(/.test(srcOf[f]));
  // videz prelaza: kdor bere PL_LOOK.<id> ob nalaganju (js/world-medeu-obcestje.js), rabi datoteko, ki ga postavi (API.PL_LOOK.medeu = {…})
  const plOwner = {};
  for (const f of files) for (const m of srcOf[f].matchAll(/\bPL_LOOK\.([a-z0-9_]+)\s*=(?!=)/g)) if (!(m[1] in plOwner)) plOwner[m[1]] = f;
  const wrapDeps = {};
  for (const f of files) {
    const src = srcOf[f], w = new Set();
    for (const m of src.matchAll(/\bPL_LOOK\.([a-z0-9_]+)\b(?!\s*=(?!=))/g)) if (plOwner[m[1]]) w.add(plOwner[m[1]]);
    if (/\brbLook\b/.test(src) && !rbProv.includes(f)) rbProv.forEach(x => w.add(x));
    for (const m of src.matchAll(/\bWorld\.ext\.([a-z0-9_]+)\b(?!\s*=(?!=))/g)) if (themes[m[1]]) w.add(themes[m[1]]);
    if (/\bWorld\.ext\[[^\]]+\](?!\s*=(?!=))/.test(src)) for (const m of src.matchAll(/'([a-z0-9_]+)'/g)) if (themes[m[1]]) w.add(themes[m[1]]);
    w.delete(f); wrapDeps[f] = w;
  }
  const deps = {};
  for (const f of files) {
    const d = new Set(wrapDeps[f]);
    for (const k of uses[f]) { const o = owner[k]; if (o && o !== f) d.add(o); }
    if (dataOf[f]) d.add(dataOf[f]);
    deps[f] = d;
  }
  const closure = (f, seen = new Set()) => { if (seen.has(f)) return seen; seen.add(f); for (const d of deps[f] || []) closure(d, seen); return seen; };
  return { files, deps, themes, closure };
}

// proge: id → { theme, frozen }
export function tracks() {
  const list = JSON.parse(rd('tests/golden/testne-proge.json')).proge;
  const out = {};
  for (const fn of fs.readdirSync(path.join(ROOT, 'js/tracks')).filter(f => /^[a-z0-9]+\.js$/.test(f))) {
    const src = rd('js/tracks/' + fn), id = fn.replace(/\.js$/, '');
    const theme = (src.match(/\btheme:\s*'([a-z0-9_]+)'/) || [])[1] || 'lake';
    const frozen = list.includes(id) || FROZEN_EXTRA.includes(id) || /\b(test|pending):\s*true/.test(src);
    out[id] = { theme, frozen };
  }
  return out;
}

// VRSTNI RED ob nalaganju: datoteke ob progi ovijejo kljuke sveta že, ko se naložijo (PL_LOOK.izoard.extra, World.ext.<tema> …), zato mora
// ovijanje teči v vrstnem redu index.html. Skripte strani do zadnje datoteke sveta požene v Node (brez DOM) in za vsako lastnost predmeta World
// (in vsega, kar visi na njem: World.api, World.ext, API.PL_LOOK.<id> …) zapiše, katera datoteka jo ob nalaganju bere in katera zapiše.
// Vrne Map: pot lastnosti → { datoteka: { r, w } }, samo lastnosti, ki jih kdo zapiše in jih rabita vsaj dve datoteki
const traces = new Map();
export function hookTrace(html) {
  const worlds = new Set(worldFiles(html));
  const srcs = [...html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="(js\/[^"?#]+\.js)[^"]*"/g)].map(m => m[1]);
  const at = srcs.indexOf('js/world.js'), key = srcs.join();
  if (traces.has(key)) return traces.get(key);
  const ctx = vm.createContext({ console, setTimeout, performance }); ctx.window = ctx.self = ctx;
  const run = (f, src = rd(f)) => vm.runInContext(src, ctx, { filename: f });
  srcs.slice(0, at).forEach(f => run(f));
  const ws = rd('js/world.js'), wv = ws.replace(/^(?:const|let) World =/m, 'var World =');
  if (wv === ws && !/^var World =/m.test(ws)) throw new Error('js/world.js: ni »const World =«');
  run('js/world.js', wv);
  const log = new Map(), raw = new Map(), seen = new WeakMap(); let cur = '';
  const put = (p, op) => { if (!log.has(p)) log.set(p, {}); const l = log.get(p); (l[cur] = l[cur] || { r: false, w: false })[op] = true; };
  // (samo navadni predmeti: funkcije, seznami in predmeti three.js ostanejo, kot so)
  const plain = (o) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return false; const q = Object.getPrototypeOf(o); return !q || (q.constructor && q.constructor.name === 'Object'); };
  const wrap = (o, p) => {
    if (!plain(o) || raw.has(o)) return o;
    if (seen.has(o)) return seen.get(o);   // (isti predmet po drugi poti: prva pot)
    const q = new Proxy(o, {
      get(t, k) { if (typeof k === 'symbol') return t[k]; put(p + '.' + k, 'r'); const d = Object.getOwnPropertyDescriptor(t, k), v = t[k]; return d && !d.configurable && !d.writable && !d.get ? v : wrap(v, p + '.' + k); },
      set(t, k, v) { if (raw.has(v)) v = raw.get(v); put(p + '.' + String(k), k in t && t[k] === v ? 'r' : 'w'); t[k] = v; return true; },   // (World.ext = World.ext || {}: nič novega)
      defineProperty(t, k, d) { put(p + '.' + String(k), 'w'); return Reflect.defineProperty(t, k, d); },
      deleteProperty(t, k) { put(p + '.' + String(k), 'w'); return delete t[k]; },
      has(t, k) { put(p + '.' + String(k), 'r'); return k in t; },
      ownKeys(t) { for (const k of Object.keys(t)) put(p + '.' + k, 'r'); return Reflect.ownKeys(t); },
    });
    raw.set(q, o); seen.set(o, q); return q;
  };
  ctx.World = wrap(ctx.World, 'World');
  for (const f of srcs.slice(at + 1)) if (worlds.has(f) || /^js\/data\//.test(f)) { cur = f; run(f); }
  const out = new Map([...log].filter(([, l]) => Object.keys(l).length > 1 && Object.values(l).some(x => x.w)));
  traces.set(key, out); return out;
}

// napake vrstnega reda, če so lene datoteke lazy (datoteka → teme): lena a in za njo na strani b rabita isto lastnost (vsaj ena jo zapiše), b pa se
// naloži pred a: ob zagonu, ali pri drugi temi brez a. Primer: world-izoard.js lena, world-izoard-dan.js ob zagonu
export function orderFaults(html, lazy) {
  const files = worldFiles(html), pos = new Map(files.map((f, i) => [f, i])), out = [];
  for (const [prop, l] of hookTrace(html)) {
    const fs_ = Object.keys(l).sort((a, b) => pos.get(a) - pos.get(b));
    fs_.forEach((a, i) => { if (lazy[a]) for (const b of fs_.slice(i + 1)) {
      if ((l[a].w || l[b].w) && !(lazy[b] && lazy[b].every(t => lazy[a].includes(t)))) out.push({ prop, a, b });
    } });
  }
  return out;
}

export function manifest(html) {
  const A = analyse(html), T = tracks();
  const order = (s) => A.files.filter(f => s.has(f));
  const need = {}; const eager = new Set();
  for (const [id, t] of Object.entries(T)) {
    const f = A.themes[t.theme];
    const s = f ? A.closure(f) : new Set();
    need[id] = order(s);
    if (t.frozen) s.forEach(x => eager.add(x));
  }
  // datoteke brez proge (pomočniki, npr. zastave, cesta, ljudje, zaslon, ovijalci kljuk: chase-bt…, ob progi) ostanejo ob zagonu
  const used = new Set(Object.values(need).flat());
  for (const f of A.files) if (!used.has(f)) eager.add(f);
  // datoteke, ki jih rabi datoteka ob zagonu, so tudi ob zagonu (ob nalaganju ali gradnji) — do konca
  const grow = () => { let grew = true; while (grew) { grew = false; for (const f of [...eager]) for (const d of A.deps[f]) if (!eager.has(d)) { eager.add(d); grew = true; } } };
  let lazy, real, svet, themes;
  for (;;) {
    grow();
    lazy = A.files.filter(f => !eager.has(f));
    real = {}; svet = {}; themes = {};
    for (const [id, t] of Object.entries(T)) if (!t.frozen) {
      real[id] = { theme: t.theme, files: need[id], lazy: need[id].filter(f => lazy.includes(f)) };
      for (const f of real[id].lazy) (svet[f] = svet[f] || new Set()).add(t.theme);
    }
    for (const f of lazy) themes[f] = [...(svet[f] || [])].sort();
    // (lena, ki bi stekla za datoteko, ki ji na strani sledi in ovije isto kljuko: ob zagonu)
    const bad = orderFaults(html, themes); if (!bad.length) break;
    bad.forEach(x => eager.add(x.a));
  }
  // lena datoteka rabi samo datoteke ob zagonu in lene pred seboj, ki se naložijo za iste teme (World.need jih naloži po vrsti)
  const problems = [];
  for (const f of lazy) for (const d of A.deps[f]) if (!eager.has(d)) {
    // (datoteka za njo: na strani se vse naloži po vrsti, zato jo lahko rabi samo ob gradnji, npr. World.killarObcestje iz
    // js/world-killar-obcestje.js; dovolj je, da se naloži za iste teme, World.need počaka obe)
    for (const th of svet[f] || []) if (!(svet[d] && svet[d].has(th))) problems.push(f + ' (' + th + ') rabi ' + d + ', ki se za ' + th + ' ne naloži');
  }
  return { lazy, eager: A.files.filter(f => eager.has(f)), themes, tracks: real, problems };
}

// ključ lene datoteke za js/leno.js: svet-<ime> (js/world-<ime>.js) ali svet-podatki-<ime> (js/data/<ime>.js)
export const lazyKey = (f) => 'svet-' + f.replace(/^js\/world-/, '').replace(/^js\/data\//, 'podatki-').replace(/\.js$/, '');
// index.html, kot mora biti: vrstica lene datoteke je <link rel="x-lazy-script" data-lazy="<ključ>" data-svet="<teme>" href="…"> na mestu, kjer je bila
// <script src>; datoteka, ki se je ne da več naložiti leno (rabi jo kaj ob zagonu), spet <script src>
export function rewrite(html) {
  const M = manifest(html);
  return html.replace(/^(?:<script src="(js\/(?:world-[a-z0-9]+(?:-[a-z0-9]+)*|data\/[a-z0-9]+)\.js)"><\/script>|<link rel="x-lazy-script" data-lazy="[^"]*" data-svet="[^"]*" href="(js\/(?:world-[a-z0-9]+(?:-[a-z0-9]+)*|data\/[a-z0-9]+)\.js)">)$/gm, (line, a, b) => {
    const f = a || b;
    return M.lazy.includes(f) ? `<link rel="x-lazy-script" data-lazy="${lazyKey(f)}" data-svet="${M.themes[f].join(' ')}" href="${f}">` : `<script src="${f}"></script>`;
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const html = rd('index.html'), M = manifest(html);
  if (M.problems.length) { console.error('NAPAKA: ' + M.problems.join('; ')); process.exit(1); }
  if (process.argv.includes('--write') || process.argv.includes('--check')) {
    const out = rewrite(html);
    if (out === html) { console.log('index.html: lene povezave svetov OK (' + M.lazy.length + ')'); process.exit(0); }
    if (process.argv.includes('--check')) { console.error('index.html: lene povezave svetov niso, kot jih izračuna orodje: node tools/svet-odvisnosti.mjs --write'); process.exit(1); }
    fs.writeFileSync(path.join(ROOT, 'index.html'), out); console.log('index.html: zapisano (' + M.lazy.length + ' lenih)'); process.exit(0);
  }
  if (process.argv.includes('--json')) { console.log(JSON.stringify(M, null, 1)); process.exit(0); }
  const kb = (f) => (fs.statSync(path.join(ROOT, f)).size / 1024).toFixed(0);
  console.log('lene (' + M.lazy.length + '): ' + M.lazy.map(f => f.replace(/^js\/(world-)?/, '').replace(/\.js$/, '') + ' ' + kb(f) + ' kB').join(', '));
  console.log('ob zagonu (' + M.eager.length + ')');
  for (const [id, t] of Object.entries(M.tracks)) console.log('  ' + id.padEnd(14) + (t.lazy.join(' ') || '—'));
}
