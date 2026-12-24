// The site's previews without a second copy of main's files (tools/predogled-posnetki.js, tools/predogled-deljene.js, tools/predogled.mjs,
// js/menu.js vidSrc; .github/workflows/stran.yml). The menu's videos (assets/maps/: fly-, corner-, heli-<id>.webm) are ~93 MB of a tree, and the
// site holds main and the previews in 1 GB: a preview keeps no copy of a video that is the same file as main's, and its menu plays main's own;
// nor of the other files of assets/ the same as main's, which its own service worker fetches from the site's root.
// 1. the menu: every video's address goes through vidSrc, which reads MENU.mainVideos (the list the tool writes); the repository's own
//    js/menu-data.js carries no such list (main plays its own files)
// 2. shareVideos on trees in a temp folder: the same files taken out and listed, the pull request's own (changed, new) and everything that
//    is not such a video kept, main untouched; a second run, an older menu, a tree with a part missing, a folder not under the site, a link
//    in the tree: nothing taken, nothing written
// 3. the whole build in a repository of its own (an origin with two pull requests' heads, node tools/predogled.mjs <site> --prs <list>):
// (sizes 1.4-1.5 MB: the fixture carries the real js/menu.js, js/menu-data.js and sw.js, which grow)
//    main with all its videos, the preview with the new menu without main's, its page stamped with the list in (the workflow's
//    --check-stamped passes), the preview with an older menu as it was; under a short limit the lighter preview still goes in
// 4. shareAssets: the same files of assets/ out (not the media, not what the pages and stylesheets name), the list, sw.js with its handler
//    in front, the pages with their short script; the handler (run with a stand-in service worker): a listed file from the root, the
//    preview's own (changed, new) past it to sw.js's own; the pages' script: stops and installs only when the preview's own does not run them;
//    the waiting page: progress, a few retries when the download breaks off or stands still, then a button, never a loop of reloads
//   node tests/predogled.test.js
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { shareVideos, VIDEO, KNOWS } = require('../tools/predogled-posnetki.js');
const { shareAssets, LIST, MARK, SW_HEAD, PAGE_HEAD } = require('../tools/predogled-deljene.js');

const REPO = path.resolve(__dirname, '..');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const put = (f, data) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
const has = (f) => fs.existsSync(f);
const ls = (d) => fs.readdirSync(d).sort().join(' ');
// the list a preview's js/menu-data.js ends with, as the menu reads it
const listOf = (file) => { const w = { MENU: null }; vm.runInNewContext(fs.readFileSync(file, 'utf8'), { window: w }); return w.MENU && w.MENU.mainVideos; };

// 1. the menu
const menu = fs.readFileSync(path.join(REPO, 'js', 'menu.js'), 'utf8'), data = fs.readFileSync(path.join(REPO, 'js', 'menu-data.js'), 'utf8');
const def = (menu.match(/^\s*const vidSrc = .*$/m) || [''])[0];
{
  // (.webm' in the code: a video's name in a string; the comments name them as <id>.webm)
  const plain = (menu.match(/\.webm['"`]/g) || []).length, through = (menu.match(/vidSrc\('(?:fly|corner|heli)-' \+ t\.id \+ '\.webm'\)/g) || []).length;
  check('js/menu.js: the flyover, the corner\'s video and the helicopter\'s flight take their address from vidSrc, no video beside them',
    through === 3 && plain === 3 && ['fly', 'corner', 'heli'].every(k => menu.includes(`vidSrc('${k}-' + t.id + '.webm')`)), `${through} through vidSrc of ${plain} names of a video`);
  check('js/menu.js knows the list (' + KNOWS + '), the repository\'s js/menu-data.js carries none', menu.includes(KNOWS) && !data.includes(KNOWS));
  // nowhere else in the game: a video's address built past vidSrc would be missing only in a preview (the recording's own file name is
  // no address: '.mp4' : '.webm' in js/game.js)
  const walk = (d) => fs.readdirSync(path.join(REPO, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.(js|css)$/.test(e.name) ? [d + '/' + e.name] : []);
  // (the pages and sw.js by the names the site publishes: GAME in tools/predogled.mjs)
  const game = JSON.parse((/const GAME\s*=\s*(\[[^\]]*\])/.exec(fs.readFileSync(path.join(REPO, 'tools', 'predogled.mjs'), 'utf8')) || [0, '[]'])[1].replace(/'/g, '"'));
  const pages = game.filter(f => /\.(html|js)$/.test(f));
  const code = [...walk('js'), ...walk('css'), ...pages], past = [];
  for (const f of code) {
    const t = fs.readFileSync(path.join(REPO, f), 'utf8').replace(/vidSrc\('(?:fly|corner|heli)-' \+ t\.id \+ '\.webm'\)/g, '').replace(/'\.mp4' : '\.webm'/g, '');
    if (/\.webm['"`]/.test(t)) past.push(f);
  }
  check('no other file of the game names a video (js/, css/, sw.js, the pages)', past.length === 0 && code.length > 50 && pages.includes('index.html') && pages.includes('sw.js'), past.join(', ') || code.length + ' files, ' + pages.join(' '));
  let src = null;
  try { src = (D) => vm.runInNewContext(def + '\nvidSrc', { D }); src({}); } catch (e) { src = null; }
  const V = { root: '../../', files: ['fly-a.webm', 'heli-a.webm'] };
  check('vidSrc: the game\'s own file without a list, main\'s for a listed file, the preview\'s own for any other',
    !!src && src({})('fly-a.webm') === 'assets/maps/fly-a.webm' && src({ mainVideos: V })('fly-a.webm') === '../../assets/maps/fly-a.webm' &&
    src({ mainVideos: V })('heli-a.webm') === '../../assets/maps/heli-a.webm' && src({ mainVideos: V })('corner-a.webm') === 'assets/maps/corner-a.webm' &&
    src({ mainVideos: {} })('fly-a.webm') === 'assets/maps/fly-a.webm', def.trim().slice(0, 80));
  check('the videos\' names: fly-, corner-, heli-<id>.webm and nothing else',
    ['fly-pikes.webm', 'corner-nring.webm', 'heli-spa.webm', 'fly-great_alpine-2.webm'].every(f => VIDEO.test(f)) &&
    ['fly-a.webp', 'heli-a.json', 'top-a.webm', 'fly-a b.webm', 'fly-a.webm.txt', 'Fly-a.webm', 'fly-.webm', '../fly-a.webm', 'fly-a/b.webm'].every(f => !VIDEO.test(f)));
}

// 2. shareVideos on trees in a temp folder
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'predogled-'));
const MENU_NEW = '// the menu\n' + def + '\n', MENU_OLD = '// the menu of a branch from before the list\n', DATA = 'window.MENU = { tracks: [] };\nwindow.MENU.lens = {};';
const SW = fs.readFileSync(path.join(REPO, 'sw.js'), 'utf8');
const A = Buffer.alloc(3000, 1), B = Buffer.alloc(2000, 2), B2 = Buffer.alloc(2000, 3), C = Buffer.alloc(1500, 4), H = Buffer.alloc(4000, 5), N = Buffer.alloc(700, 6);
// a tree: main's (the site's root) or a preview's
const tree = (dir, o = {}) => {
  put(path.join(dir, 'index.html'), '<!doctype html>\n<html><head><meta charset="utf-8">\n<script src="js/menu-data.js"></script>\n<script src="js/menu.js"></script>\n</head></html>\n');
  if (o.sw) put(path.join(dir, 'sw.js'), SW);
  put(path.join(dir, 'js', 'menu.js'), o.menu || MENU_NEW);
  put(path.join(dir, 'js', 'menu-data.js'), DATA);
  const m = path.join(dir, 'assets', 'maps');
  put(path.join(m, 'fly-a.webm'), A); put(path.join(m, 'fly-b.webm'), o.b || B); put(path.join(m, 'corner-a.webm'), C); put(path.join(m, 'heli-a.webm'), H);
  put(path.join(m, 'fly-a.webp'), 'poster'); put(path.join(m, 'heli-a.json'), '{}'); put(path.join(m, 'top-a.webp'), 'map');
  for (const [f, buf] of Object.entries(o.more || {})) put(path.join(m, f), buf);
  return dir;
};
try {
  const site = tree(path.join(tmp, 'site')), mainMaps = path.join(site, 'assets', 'maps'), before = ls(mainMaps);
  {
    // (fly-b changed with the same size, fly-n new, top-a.webm not a video of the list)
    const dir = tree(path.join(site, 'beta', '7'), { b: B2, more: { 'fly-n.webm': N, 'top-a.webm': A } }), m = path.join(dir, 'assets', 'maps');
    const r = shareVideos(site, dir), V = listOf(path.join(dir, 'js', 'menu-data.js'));
    check('the same videos as main\'s are taken out of the preview and counted', r.files.join(' ') === 'corner-a.webm fly-a.webm heli-a.webm' && r.bytes === A.length + C.length + H.length &&
      !has(path.join(m, 'fly-a.webm')) && !has(path.join(m, 'corner-a.webm')) && !has(path.join(m, 'heli-a.webm')), r.files.join(' ') + ', ' + r.bytes + ' B');
    check('a changed video, a new one, the posters and every other file stay in the preview', ls(m) === 'fly-a.webp fly-b.webm fly-n.webm heli-a.json top-a.webm top-a.webp' &&
      fs.readFileSync(path.join(m, 'fly-b.webm')).equals(B2), ls(m));
    check('the preview\'s js/menu-data.js: as it was, then the list with the way to the site\'s root', fs.readFileSync(path.join(dir, 'js', 'menu-data.js'), 'utf8').startsWith(DATA + '\n') &&
      !!V && V.root === '../../' && V.files.join(' ') === r.files.join(' '), JSON.stringify(V));
    check('main keeps every file', ls(mainMaps) === before && fs.readFileSync(path.join(mainMaps, 'fly-a.webm')).equals(A), ls(mainMaps));
    // the menu of the preview, with the list the tool wrote: main's file where the preview has none, its own where it has one
    const src = vm.runInNewContext(def + '\nvidSrc', { D: { mainVideos: V } }), at = (f) => path.join(dir, src(f));
    check('every video the preview\'s menu asks for is on the site', ['fly-a.webm', 'fly-b.webm', 'fly-n.webm', 'corner-a.webm', 'heli-a.webm'].every(f => has(at(f))) &&
      path.resolve(at('fly-a.webm')) === path.join(mainMaps, 'fly-a.webm') && path.resolve(at('fly-b.webm')) === path.join(m, 'fly-b.webm'));
    const text = fs.readFileSync(path.join(dir, 'js', 'menu-data.js'), 'utf8'), again = shareVideos(site, dir);
    check('a second run changes nothing', again.files.length === 0 && again.bytes === 0 && fs.readFileSync(path.join(dir, 'js', 'menu-data.js'), 'utf8') === text && ls(mainMaps) === before);
  }
  const untouched = (dir, name, o) => {
    const full = ls(path.join(dir, 'assets', 'maps')), text = fs.readFileSync(path.join(dir, 'js', 'menu-data.js'), 'utf8');
    const r = shareVideos(o && o.root || site, dir);
    check(name, r.files.length === 0 && r.bytes === 0 && ls(path.join(dir, 'assets', 'maps')) === full && fs.readFileSync(path.join(dir, 'js', 'menu-data.js'), 'utf8') === text &&
      ls(mainMaps) === before, ls(path.join(dir, 'assets', 'maps')));
  };
  untouched(tree(path.join(site, 'beta', '8'), { menu: MENU_OLD }), 'a preview whose menu does not read the list keeps every video');
  untouched(tree(path.join(site, 'beta', '9'), { b: B2, more: { 'fly-a.webm': Buffer.alloc(3000, 9), 'corner-a.webm': N, 'heli-a.webm': N } }), 'a preview with every video its own keeps them, and gets no list');
  untouched(tree(path.join(tmp, 'other')), 'a folder that is not under the site: nothing taken');
  {
    const bare = tree(path.join(tmp, 'bare')); fs.rmSync(path.join(bare, 'assets', 'maps'), { recursive: true });   // (main with no videos at all)
    const dir = tree(path.join(bare, 'beta', '10')), r = shareVideos(bare, dir);
    check('a site whose main has no videos: the preview keeps its own, and gets no list', r.files.length === 0 && ls(path.join(dir, 'assets', 'maps')) === before && !listOf(path.join(dir, 'js', 'menu-data.js')), ls(path.join(dir, 'assets', 'maps')));
  }
  {
    const dir = tree(path.join(site, 'beta', '11')); fs.rmSync(path.join(dir, 'js', 'menu-data.js'));
    const r = shareVideos(site, dir);
    check('a preview without js/menu-data.js keeps every video (no place for the list)', r.files.length === 0 && has(path.join(dir, 'assets', 'maps', 'fly-a.webm')) && !has(path.join(dir, 'js', 'menu-data.js')));
  }
  // links in a pull request's tree: nothing is deleted or written through one
  let links = true;
  try { fs.symlinkSync(mainMaps, path.join(tmp, 'probe')); } catch (e) { links = false; }
  if (!links) console.log('     (no symbolic links here: the checks with a link in the tree are skipped)');
  else {
    const d12 = tree(path.join(site, 'beta', '12'));
    fs.rmSync(path.join(d12, 'assets', 'maps'), { recursive: true }); fs.symlinkSync(mainMaps, path.join(d12, 'assets', 'maps'));
    const r12 = shareVideos(site, d12);
    check('a preview whose assets/maps is a link to main\'s: nothing deleted through it', r12.files.length === 0 && ls(mainMaps) === before && !listOf(path.join(d12, 'js', 'menu-data.js')), ls(mainMaps));
    const d13 = tree(path.join(site, 'beta', '13')), out = path.join(tmp, 'outside.js');
    put(out, DATA); fs.rmSync(path.join(d13, 'js', 'menu-data.js')); fs.symlinkSync(out, path.join(d13, 'js', 'menu-data.js'));
    const r13 = shareVideos(site, d13);
    check('a preview whose js/menu-data.js is a link: nothing written through it, every video kept', r13.files.length === 0 && fs.readFileSync(out, 'utf8') === DATA && has(path.join(d13, 'assets', 'maps', 'fly-a.webm')));
    const d14 = tree(path.join(site, 'beta', '14')), v = path.join(d14, 'assets', 'maps', 'fly-a.webm');
    fs.rmSync(v); fs.symlinkSync(path.join(mainMaps, 'fly-a.webm'), v);
    const r14 = shareVideos(site, d14);
    check('a video that is a link stays as it is, the plain files beside it are shared', r14.files.join(' ') === 'corner-a.webm fly-b.webm heli-a.webm' && fs.lstatSync(v).isSymbolicLink() && ls(mainMaps) === before, r14.files.join(' '));
  }
} catch (e) { check('the trees in a temp folder', false, String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); }

let later = Promise.resolve();   // (the checks of 4 that wait for promises: before the end)
// 4. shareAssets on trees in the temp folder (before 3, which deletes it), its service worker's handler and the pages' short script
try {
  const P = (n, b) => Buffer.alloc(n, b);
  const files = { 'tracks/x.webp': P(900, 1), 'tracks/y.webp': P(800, 2), 'menu/bg.webp': P(700, 3), 'music/m.mp3': P(600, 4), 'geo/g.json': P(500, 5), 'maps/top-a.webp': P(400, 6), 'maps/fly-a.webm': P(300, 7) };
  const site4 = path.join(tmp, 'site4');
  const t4 = (dir, o = {}) => {
    put(path.join(dir, 'index.html'), '<!doctype html>\n<html lang="sl">\n<head>\n<meta charset="utf-8">\n<link rel="stylesheet" href="css/a.css">\n</head><body></body></html>\n');
    put(path.join(dir, 'garaza.html'), '<!doctype html>\n<html><head><meta charset="utf-8"><title>g</title></head></html>\n');
    put(path.join(dir, 'css', 'a.css'), 'body { background: url("../assets/menu/bg.webp"); }\n');
    put(path.join(dir, 'sw.js'), SW);
    for (const [f, b] of Object.entries(Object.assign({}, files, o.more || {}))) put(path.join(dir, 'assets', f), b);
    return dir;
  };
  t4(site4);
  const mainList = () => fs.readdirSync(path.join(site4, 'assets'), { recursive: true }).sort().join(' ');
  const mainBefore = mainList();
  // (y.webp changed with the same size, z.webp new)
  const d = t4(path.join(site4, 'beta', '21'), { more: { 'tracks/y.webp': P(800, 9), 'tracks/z.webp': P(100, 8) } });
  const pageBefore = fs.readFileSync(path.join(d, 'index.html'), 'utf8');
  const r = shareAssets(site4, d), L = has(path.join(d, LIST)) ? JSON.parse(fs.readFileSync(path.join(d, LIST), 'utf8')) : null;
  check('shareAssets: the files the same as main\'s out of the preview and counted', r.files.join(' ') === 'assets/geo/g.json assets/maps/top-a.webp assets/tracks/x.webp' && r.bytes === 1800 &&
    ['geo/g.json', 'maps/top-a.webp', 'tracks/x.webp'].every(f => !has(path.join(d, 'assets', f))), r.files.join(' ') + ', ' + r.bytes + ' B');
  check('a changed picture, a new one, the music, a video and what a stylesheet names stay in the preview',
    ['tracks/y.webp', 'tracks/z.webp', 'music/m.mp3', 'maps/fly-a.webm', 'menu/bg.webp'].every(f => has(path.join(d, 'assets', f))) && fs.readFileSync(path.join(d, 'assets', 'tracks', 'y.webp')).equals(P(800, 9)));
  check('the list: the way to the site\'s root and the files left out', !!L && L.root === '../../' && L.files.join(' ') === r.files.join(' '), JSON.stringify(L));
  const page = fs.readFileSync(path.join(d, 'index.html'), 'utf8');
  check('sw.js with the handler in front, the pages with the short script right after the charset, main untouched',
    fs.readFileSync(path.join(d, 'sw.js'), 'utf8') === SW_HEAD + SW && page === pageBefore.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + PAGE_HEAD) &&
    fs.readFileSync(path.join(d, 'garaza.html'), 'utf8').includes('<meta charset="utf-8">\n' + PAGE_HEAD) && mainList() === mainBefore &&
    fs.readFileSync(path.join(site4, 'sw.js'), 'utf8') === SW && !fs.readFileSync(path.join(site4, 'index.html'), 'utf8').includes(MARK));
  check('the short script names no file a page links (tools/stamp.js, sw.js\'s offline save)', !/<(?:script|link)\b[^>]*\s(?:src|href)\s*=/i.test(PAGE_HEAD) && (PAGE_HEAD.match(/<script\b/g) || []).length === 1 && !/<\/script>[\s\S]*\S/.test(PAGE_HEAD.trim()));
  const again = shareAssets(site4, d);
  check('a second run changes nothing', again.files.length === 0 && fs.readFileSync(path.join(d, 'index.html'), 'utf8') === page && fs.readFileSync(path.join(d, 'sw.js'), 'utf8') === SW_HEAD + SW);
  const keeps = (dir, name, root) => {
    const before = fs.readdirSync(path.join(dir, 'assets'), { recursive: true }).sort().join(' '), rr = shareAssets(root || site4, dir);
    check(name, rr.files.length === 0 && fs.readdirSync(path.join(dir, 'assets'), { recursive: true }).sort().join(' ') === before && !has(path.join(dir, LIST)) &&
      (!has(path.join(dir, 'sw.js')) || !fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').includes(MARK)) && mainList() === mainBefore);
  };
  keeps(t4(path.join(tmp, 'other4')), 'a folder that is not under the site: nothing left out');
  { const x = t4(path.join(site4, 'beta', '22')); fs.rmSync(path.join(x, 'sw.js')); keeps(x, 'a preview without sw.js keeps every file'); }
  { const x = t4(path.join(site4, 'beta', '23')); fs.rmSync(path.join(x, 'index.html')); keeps(x, 'a preview without index.html keeps every file'); }
  let links = true;
  try { fs.symlinkSync(path.join(site4, 'assets'), path.join(tmp, 'probe4')); } catch (e) { links = false; }
  if (links) {
    const x = t4(path.join(site4, 'beta', '24')); fs.rmSync(path.join(x, 'assets'), { recursive: true }); fs.symlinkSync(path.join(site4, 'assets'), path.join(x, 'assets'));
    const rr = shareAssets(site4, x);
    check('a preview whose assets/ is a link to main\'s: nothing deleted through it', rr.files.length === 0 && mainList() === mainBefore && !has(path.join(x, LIST)));
    const y = t4(path.join(site4, 'beta', '25')), v = path.join(y, 'assets', 'tracks');
    fs.rmSync(v, { recursive: true }); fs.symlinkSync(path.join(site4, 'assets', 'tracks'), v);
    const ry = shareAssets(site4, y);
    check('a folder of assets/ that is a link stays as it is, the plain files beside it are shared', ry.files.join(' ') === 'assets/geo/g.json assets/maps/top-a.webp' && mainList() === mainBefore, ry.files.join(' '));
  }

  // the handler in front of sw.js, with a stand-in service worker: the preview at https://x.test/igra/beta/21/, main at https://x.test/igra/
  const SCOPE = 'https://x.test/igra/beta/21/';
  const sw = (list) => {
    const on = [], asked = [];
    const self = { registration: { scope: SCOPE }, addEventListener: (k, f) => { if (k === 'fetch') on.push(f); } };
    const fetch = (u) => { const url = typeof u === 'string' ? u : u.url; asked.push(url); return Promise.resolve(url === SCOPE + LIST ? { ok: !!list, json: () => Promise.resolve(list) } : { from: url }); };
    vm.runInNewContext(SW_HEAD + '\nself.addEventListener("fetch", (e) => { e.reached = true; });', { self, fetch, URL, Set, Promise, console });
    const go = (u, mode, method) => {
      const e = { request: { method: method || 'GET', url: u, mode: mode || 'no-cors' }, reached: false, stopped: false, res: null, stopImmediatePropagation() { this.stopped = true; }, respondWith(p) { this.res = p; } };
      for (const f of on) { f(e); if (e.stopped) break; }
      return e;
    };
    return { go, asked };
  };
  const tick = () => new Promise(res => setTimeout(res, 0));
  const run4 = async () => {
    const w = sw(L);
    const first = w.go(SCOPE + 'assets/tracks/x.webp?v=1');   // (before any page: the list is read first)
    check('the handler is first: a file of assets/ before the list is read waits for it, then main\'s from the root (the query kept)', first.stopped && !first.reached && !!first.res &&
      (await first.res).from === 'https://x.test/igra/assets/tracks/x.webp?v=1' && w.asked[0] === SCOPE + LIST, JSON.stringify(w.asked));
    const nav = w.go(SCOPE, 'navigate'); await tick(); await tick();
    check('a page opened: the list read again, the page to sw.js\'s own', nav.reached && !nav.stopped && w.asked.filter(u => u === SCOPE + LIST).length === 2);
    const own = w.go(SCOPE + 'assets/tracks/y.webp'), neu = w.go(SCOPE + 'assets/tracks/z.webp'), js = w.go(SCOPE + 'js/menu.js?v=12345678'), out = w.go('https://x.test/igra/assets/tracks/x.webp');
    check('the preview\'s own picture (changed, new), its scripts and main\'s addresses go past the handler to sw.js\'s own', own.reached && neu.reached && js.reached && out.reached && !own.res && !neu.res && !out.res);
    const shared = w.go(SCOPE + 'assets/geo/g.json'), music = w.go(SCOPE + 'assets/music/m.mp3');
    check('a listed file: main\'s from the root at once, the music the preview\'s own', shared.stopped && !shared.reached && (await shared.res).from === 'https://x.test/igra/assets/geo/g.json' && music.reached);
    const enc = w.go(SCOPE + 'assets/maps/top%2Da.webp');
    check('an address written with escapes is the same file', enc.stopped && (await enc.res).from === 'https://x.test/igra/assets/maps/top-a.webp');
    const post = sw(L).go(SCOPE + 'assets/geo/g.json', 'no-cors', 'POST');
    check('a POST to a listed address goes past the handler', post.reached && !post.stopped && !post.res);
    const none = sw(null), n1 = none.go(SCOPE + 'assets/geo/g.json'), r1 = n1.res && await n1.res, n2 = none.go(SCOPE + 'assets/geo/g.json');
    check('without a list (an older build): the preview\'s own file, and then past the handler', !!r1 && r1.from === SCOPE + 'assets/geo/g.json' && n2.reached);
    // the real sw.js after the handler: one script, no name twice
    let okSw = true;
    try { new vm.Script(SW_HEAD + SW); vm.runInNewContext(SW_HEAD + SW, { self: { registration: { scope: SCOPE }, addEventListener() { } }, caches: {}, fetch() { }, URL, Set, Promise, Response: function () { }, console }); } catch (e) { okSw = String(e); }
    check('the preview\'s sw.js (the handler and the game\'s sw.js) runs', okSw === true, okSw);

    // the pages' short script, with a stand-in browser
    // (o.regs: what each register() gives, in turn: 'on' the worker installed, 'no' refused, a worker of worker(); o.saved: what sw.js has
    // saved so far; the clock runs by hand: sec(n))
    const HTML = '<script src="js/a.js?v=1"></script><template><script src="js/b.js?v=1"></script></template>' +
      '<link rel="x-lazy-script" href="css/c.css?v=1"><script src="https://y.test/z.js"></script><!-- <script src="js/old.js"></script> -->';
    const worker = (state) => { const w = { state, said: [], f: null, addEventListener: (k, f) => { w.f = f; }, postMessage: (m) => w.said.push(m), to(x) { w.state = x; w.f(); } }; return w; };
    const page = (o) => {
      const log = { stop: 0, reg: [], warn: 0, html: null, reload: 0, store: o.store || {} }, store = log.store, els = {}, timers = [], regs = (o.regs || []).slice();
      let now = 0, every = null;
      const el = (id) => els[id] || (els[id] = { hidden: true, textContent: '' });
      const sw = o.none ? undefined : { controller: o.ctl ? { scriptURL: o.ctl } : null, register: (u) => {
        log.reg.push(u); const x = regs.length ? regs.shift() : 'on';
        return x === 'no' ? Promise.reject(new Error('refused')) : Promise.resolve(x === 'on' ? { active: { state: 'activated' } } : x.state === 'activated' ? { active: x } : { installing: x, active: x.old });
      } };
      const ctx = { navigator: { serviceWorker: sw }, location: { href: 'https://x.test/igra/beta/21/index.html', reload() { log.reload++; } }, URL, Promise, Error,
        sessionStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { if (o.full) throw new Error('full'); store[k] = v; }, removeItem: (k) => { delete store[k]; } },
        window: { stop() { log.stop++; } }, document: { documentElement: { set innerHTML(v) { log.html = v; } }, getElementById: el }, console: { warn() { log.warn++; } },
        caches: { open: () => Promise.resolve({ keys: () => Promise.resolve((o.saved || []).map(u => ({ url: SCOPE + u }))) }) },
        fetch: () => (o.off ? Promise.reject(new Error('offline')) : Promise.resolve({ ok: true, text: () => Promise.resolve(HTML) })),
        
        setInterval: (f) => { every = f; }, setTimeout: (f, ms) => { timers.push({ at: now + ms / 1000, f }); } };
      vm.runInNewContext(PAGE_HEAD.replace(/^<script>|<\/script>\s*$/g, ''), ctx);
      log.text = () => el('p-text').textContent; log.btn = el('p-again');
      const settle = async () => { for (let i = 0; i < 4; i++) await tick(); };
      log.sec = async (n) => { await settle(); for (let i = 0; i < n; i++) { now++; for (const t of timers.filter(t => t.at <= now)) { timers.splice(timers.indexOf(t), 1); t.f(); } if (every) every(); await settle(); } };
      return log;
    };
    const mine = page({ ctl: SCOPE + 'sw.js' }), mineQ = page({ ctl: SCOPE + 'sw.js?x=1' }), root = page({ ctl: 'https://x.test/igra/sw.js' }), fresh = page({});
    await tick(); await tick();
    check('the short script: run by the preview\'s own service worker, the page goes on', mine.stop === 0 && mine.reg.length === 0 && mineQ.stop === 0);
    check('the short script: run by main\'s or by none, the page stops, the preview\'s own is installed and the page opened again',
      root.stop === 1 && root.reg.join() === 'sw.js' && root.reload === 1 && /Predogled se pripravlja/.test(root.html) && fresh.stop === 1 && fresh.reload === 1);
    const loop = page({ ctl: 'https://x.test/igra/sw.js', store: root.store }), noSw = page({ none: true });
    check('the short script: opened again by itself and still not run by it, or no service worker at all: the page goes on with a warning',
      loop.stop === 0 && loop.reg.length === 0 && loop.warn === 1 && noSw.stop === 0 && noSw.warn === 1);
    const full = page({ full: true }); await full.sec(0);
    check('the short script: nowhere to note that it opened the page again: a button, not a reload by itself', full.reload === 0 && !full.btn.hidden && (full.btn.onclick(), full.reload === 1));

    // the waiting page: progress, retries, the button
    const w1 = worker('installing'), saved = ['js/a.js?v=1', 'assets/other.webp'], p1 = page({ regs: [w1], saved });
    await p1.sec(1);
    const t1 = p1.text(); saved.push('js/b.js?v=1'); await p1.sec(1); const t2 = p1.text();
    check('the waiting page: how many of the linked files are saved, and that the first time takes a while', t1 === 'Prenašam 1 od 3 datotek' && t2 === 'Prenašam 2 od 3 datotek' && /Prvič traja minuto ali dve/.test(p1.html), t1 + ' | ' + t2);
    saved.push('css/c.css?v=1', ''); w1.to('activated'); await p1.sec(0);
    check('everything saved: the page opened again once', p1.reload === 1 && p1.reg.join() === 'sw.js' && (await p1.sec(200), p1.reload === 1 && p1.reg.length === 1));
    const half = worker('installing'), rest = worker('installing'), s2 = ['js/a.js?v=1'], p2 = page({ regs: [half, rest], saved: s2 });
    await p2.sec(1); half.to('activated'); await p2.sec(0);
    const t3 = p2.text(), r3 = p2.reload; await p2.sec(5);
    check('the save broke off (the worker runs, the page itself is not saved): no reload, tried again at another address', r3 === 0 && /Poskušam znova \(1 od 3\)/.test(t3) && p2.reg.length === 2 && /^sw\.js\?znova=\d+$/.test(p2.reg[1]), t3 + ' | ' + p2.reg.join());
    s2.push(''); rest.to('activated'); await p2.sec(0);
    check('the retry saved the rest: the page opened again', p2.reload === 1);
    const dead = worker('installing'), p4 = page({ regs: [dead, 'no', 'no', 'no', worker('installing')], off: true });
    await p4.sec(0); dead.to('redundant'); await p4.sec(120);
    const n4 = p4.reg.length; await p4.sec(300);
    check('a redundant worker, then refused: three retries, then the button, no more by itself and no reload', n4 === 4 && p4.reg.length === 4 && p4.reload === 0 && !p4.btn.hidden && p4.btn.textContent === 'Poskusi znova' && /ustavil/.test(p4.text()), p4.reg.length + ', ' + p4.text());
    p4.btn.onclick(); await p4.sec(0);
    check('the button starts the download again', p4.reg.length === 5 && p4.btn.hidden && p4.reload === 0 && /Nadaljujem/.test(p4.text()));
    const hung = worker('installing'), p5 = page({ regs: [hung, worker('installing')], saved: ['js/a.js?v=1'] });
    await p5.sec(30); const t5 = p5.text(), said5 = hung.said.length; await p5.sec(35); const asked5 = hung.said.join(); await p5.sec(20);
    check('nothing new for a minute: says it waits, the worker told to break off, then tried again', /Čakam na povezavo/.test(t5) && said5 === 0 && asked5 === 'predogled-prekini' && p5.reg.length === 2 && p5.reload === 0, t5 + ' | ' + asked5 + ' | ' + p5.reg.length);
    const slow = worker('installing'), s7 = ['js/a.js?v=1'], p7 = page({ regs: [slow], saved: s7 });
    for (const u of ['js/b.js?v=1', 'css/c.css?v=1', 'assets/x.webp', 'assets/y.webp', 'assets/z.webp']) { await p7.sec(45); s7.push(u); }
    await p7.sec(45);
    check('a slow download that goes on, for minutes, files past those counted too: never broken off', slow.said.length === 0 && p7.reg.length === 1, slow.said.join() + ' | ' + p7.reg.length);
    await p7.sec(20); s7.push('assets/w.webp'); await p7.sec(5); await p7.sec(60);
    check('new files after a break-off: the next standstill asks the worker again, no new one straight away', slow.said.length === 2 && p7.reg.length === 1, slow.said.length + ' | ' + p7.reg.length);
    const bad3 = () => worker('activated'), odd = { regs: [worker('installing'), bad3(), bad3(), bad3()], saved: ['js/a.js?v=1'] }, p6 = page(odd);
    await p6.sec(0); odd.regs[0].to('activated'); await p6.sec(60);
    check('one file that never saves while the server answers: after three retries the game opens', p6.reg.length === 4 && p6.reload === 1 && p6.btn.hidden, p6.reg.length + ', ' + p6.reload);

    // the handler: the install's downloads can be broken off, the others not
    const on = {}, sig = [], self2 = { registration: { scope: SCOPE }, addEventListener: (k, f) => { on[k] = f; }, fetch: (u, x) => { sig.push(x && x.signal); return u; } }, own2 = self2.fetch;
    vm.runInNewContext(SW_HEAD, { self: self2, fetch: () => Promise.resolve({ ok: false }), URL, Set, Promise, AbortController, console });
    on.message({ data: 'predogled-prekini' }); on.install(); self2.fetch('a', { cache: 'no-cache' }); on.message({ data: 'x' });
    const before2 = sig[0].aborted; on.message({ data: 'predogled-prekini' });
    const cut = sig[0].aborted, after2 = self2.fetch === own2; on.install(); self2.fetch('b'); on.activate(); on.message({ data: 'predogled-prekini' });
    check('the handler: the page breaks the install\'s downloads off; once it runs, nothing is broken off', !before2 && cut && after2 && self2.fetch === own2 && !sig[1].aborted);
  };
  later = run4().catch(e => check('the handler and the short script', false, String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')));
} catch (e) { check('shareAssets on trees in a temp folder', false, String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); }

// 3. the whole build: a repository of its own, its origin with the pull requests' heads
// (sizes 1.4-1.5 MB: the fixture carries the real js/menu.js, js/menu-data.js and sw.js, which grow)
const repo = path.join(tmp, 'repo'), origin = path.join(tmp, 'origin.git');
// (without the caller's GIT_* and GAME_ROOT: from a git hook GIT_DIR would point git at the real repository)
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/.test(k) && k !== 'GAME_ROOT'));
const git = (...a) => {
  const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'protocol.file.allow=always', ...a], { cwd: repo, encoding: 'utf8', env: ENV });
  if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const build = (...more) => {
  const r = spawnSync(process.execPath, [path.join(repo, 'tools', 'predogled.mjs'), path.join(repo, '_site'), '--prs', path.join(tmp, 'prs.json'), ...more], { cwd: repo, encoding: 'utf8', env: ENV });
  return { st: r.status, out: String(r.stdout) + String(r.stderr) };
};
try {
  const BIG = Buffer.alloc(1500000);   // (a video heavy enough for the short limit below)
  for (let i = 0; i < BIG.length; i++) BIG[i] = (i * 2654435761 >>> 13) & 255;
  fs.mkdirSync(repo, { recursive: true });
  spawnSync('git', ['init', '-q', '--bare', origin], { encoding: 'utf8', env: ENV });
  git('init', '-q'); git('checkout', '-q', '-b', 'main');
  tree(repo, { more: { 'fly-a.webm': BIG }, sw: true });
  for (const f of ['predogled.mjs', 'predogled-posnetki.js', 'predogled-deljene.js', 'stamp.js']) put(path.join(repo, 'tools', f), fs.readFileSync(path.join(REPO, 'tools', f)));
  put(path.join(repo, 'maketa-menija', 'x.txt'), 'the mockup');
  put(path.join(repo, 'docs', 'x.md'), 'the notes');
  put(path.join(repo, '.gitignore'), '_site/\n');
  git('add', '-A'); git('commit', '-q', '-m', 'main');
  git('remote', 'add', 'origin', 'file://' + origin); git('push', '-q', 'origin', 'main');
  // #7: the new menu; a corner's video changed, a flyover added, the rest as on main. #8: a branch from before the list (the older menu)
  git('checkout', '-q', '-b', 'pr7');
  put(path.join(repo, 'assets', 'maps', 'corner-a.webm'), N); put(path.join(repo, 'assets', 'maps', 'fly-n.webm'), N);
  git('add', '-A'); git('commit', '-q', '-m', 'seven'); git('push', '-q', 'origin', 'pr7:refs/pull/7/head');
  const sha7 = git('rev-parse', 'HEAD');
  git('checkout', '-q', '-b', 'pr8', 'main');
  put(path.join(repo, 'js', 'menu.js'), MENU_OLD);
  git('add', '-A'); git('commit', '-q', '-m', 'eight'); git('push', '-q', 'origin', 'pr8:refs/pull/8/head');
  const sha8 = git('rev-parse', 'HEAD');
  git('checkout', '-q', 'main');
  const pr = (number, headRefName, headRefOid, updatedAt) => ({ number, title: 'Pull request ' + number, headRefName, headRefOid, isCrossRepository: false, updatedAt, labels: [] });
  put(path.join(tmp, 'prs.json'), JSON.stringify([pr(7, 'pr7', sha7, '2026-11-10T02:00:00Z'), pr(8, 'pr8', sha8, '2026-11-10T01:00:00Z')]));

  const r = build(), S = path.join(repo, '_site'), m = (k) => path.join(S, k, 'assets', 'maps');
  const line = (k) => (r.out.split('\n').find(l => l.startsWith('#' + k)) || '').trim();
  check('the site builds with both previews', r.st === 0 && has(path.join(S, 'beta', '7', 'index.html')) && has(path.join(S, 'beta', '8', 'index.html')) && !has(path.join(S, 'maketa-menija')) && !has(path.join(S, 'docs')), r.out.trim().split('\n').slice(-2).join(' | '));
  check('main in the root keeps all its videos', ls(m('.')) === 'corner-a.webm fly-a.webm fly-a.webp fly-b.webm heli-a.json heli-a.webm top-a.webp' && fs.readFileSync(path.join(m('.'), 'fly-a.webm')).equals(BIG), ls(m('.')));
  const V = has(path.join(S, 'beta', '7', 'js', 'menu-data.js')) ? listOf(path.join(S, 'beta', '7', 'js', 'menu-data.js')) : null;
  check('the preview with the new menu: main\'s videos out, its own (changed, new) in, the list in js/menu-data.js', ls(m('beta/7')) === 'corner-a.webm fly-n.webm' &&
    !!V && V.root === '../../' && V.files.join(' ') === 'fly-a.webm fly-b.webm heli-a.webm', ls(m('beta/7')) + ' | ' + JSON.stringify(V));
  check('the log says how many videos play from main, how many files of assets/ come from main and how much lighter the preview is', /^#7 pr7 \(.{7}\) → beta\/7\/ \(stamped, 0\.\d MB; 3 video\(s\) played from main, 1\.4 MB less; 3 file\(s\) of assets\/ from main, 0\.0 MB less\)$/.test(line(7)), line(7));
  const L = has(path.join(S, 'beta', '7', LIST)) ? JSON.parse(fs.readFileSync(path.join(S, 'beta', '7', LIST), 'utf8')) : null;
  check('the preview\'s list of main\'s files, its sw.js with the handler in front, main\'s sw.js and page as they were', !!L && L.root === '../../' &&
    L.files.join(' ') === 'assets/maps/fly-a.webp assets/maps/heli-a.json assets/maps/top-a.webp' && fs.readFileSync(path.join(S, 'beta', '7', 'sw.js'), 'utf8') === SW_HEAD + SW &&
    !has(path.join(S, LIST)) && !fs.readFileSync(path.join(S, 'sw.js'), 'utf8').includes(MARK) && !fs.readFileSync(path.join(S, 'index.html'), 'utf8').includes(MARK), JSON.stringify(L));
  const page = has(path.join(S, 'beta', '7', 'index.html')) ? fs.readFileSync(path.join(S, 'beta', '7', 'index.html'), 'utf8') : '';
  const chk = spawnSync(process.execPath, [path.join(repo, 'tools', 'stamp.js'), '--check-stamped'], { cwd: repo, encoding: 'utf8', env: Object.assign({}, ENV, { GAME_ROOT: path.join(S, 'beta', '7') }) });
  check('the preview\'s page is stamped with the list in and has its short script (the workflow\'s --check-stamped passes)', /js\/menu-data\.js\?v=[0-9a-f]{8}"/.test(page) && page.includes(PAGE_HEAD) && chk.status === 0, String(chk.stdout).trim().split('\n').slice(-1)[0]);
  check('the preview with an older menu: every video, no list of videos (main\'s other files of assets/ from the root)', ls(m('beta/8')) === 'corner-a.webm fly-a.webm fly-b.webm heli-a.webm' && fs.readFileSync(path.join(S, 'beta', '8', 'js', 'menu-data.js'), 'utf8') === DATA &&
    /^#8 pr8 \(.{7}\) → beta\/8\/ \(stamped, 1\.[45] MB; 3 file\(s\) of assets\/ from main, 0\.0 MB less\)$/.test(line(8)), line(8));   // (1.4 or 1.5: the size is on the edge, the real sw.js is in it)

  // a short limit: main (1.5 MB) and the preview without main's videos fit, the one that carries them does not
  const s = build('--limit', '2'), sl = (k) => (s.out.split('\n').find(l => l.startsWith('#' + k)) || '').trim();
  check('under a short limit the preview without main\'s videos still goes in, the heavy one is left out', s.st === 0 && has(path.join(S, 'beta', '7', 'index.html')) && !has(path.join(S, 'beta', '8')) &&
    /^#8: left out, 1\.[45] MB/.test(sl(8)), sl(7) + ' | ' + sl(8));
} catch (e) { check('the build in a repository of its own', false, String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); }
finally { fs.rmSync(tmp, { recursive: true, force: true }); }

later.then(() => {
  console.log(`\n${n - bad}/${n} checks passed`);
  process.exit(bad ? 1 : 0);
});
