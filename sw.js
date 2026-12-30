// Service worker: once the game has been opened, it also starts without internet (the installed app too), and whenever
// there is internet it is the newest version.
// - The page (index.html) comes from the network first. The saved copy is used when the network does not answer, answers
//   with a server error, or is slower than 4 s (one bar of signal); the network's page is then still saved for next time.
// - On the published game the scripts and styles it links carry a content stamp (?v=…: the publish step puts it on the page's links,
//   tools/stamp.js), so a saved copy of those is never out of date: they come from the saved copies first. The stamp is the file's own
//   (its contents), and it is checked before a copy is kept: right after a publish the server can still answer a new address with the old
//   file, which would otherwise stay under the new stamp for good (popravek/zvok-main-3: the old js/sfx.js, no sound in any race). Copies
//   kept before this check are checked once; a wrong one is fetched again and stays, in use too, until the right file has arrived: without
//   internet the game would otherwise lack the file. Without stamps (the
//   repository's page, e.g. on a local server) they come from the network first, and the saved copies only without internet.
// - A new index.html is saved only together with everything it links (and the fonts its stylesheets name), so the saved game is
//   always complete; files it no longer links are then removed. Each copy of the game (its own folder) keeps its own saved files.
// - The menu's pictures (assets/: the models of the tracks, the maps, the cars, the landmarks' models, the countries' flags; not the videos and the music) are kept as they are looked at, in
//   a cache of their own: the kept copy at once, the newest from the network for next time. Without internet the menu shows the pictures
//   already seen.
// To switch it off for every player: replace this file with one that, when installed, calls self.skipWaiting(), and when
// activated deletes its caches (caches.keys() starting with 'apex-racing') and calls self.registration.unregister();
// and remove the navigator.serviceWorker.register() call from js/game.js.
'use strict';
const CACHE = 'apex-racing ' + self.registration.scope;   // (the game's first name, kept: a new name would leave the saved copies behind)
const EXTRA = ['manifest.webmanifest', 'icons/icon-32.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png'];
const abs = (u) => new URL(u, self.registration.scope).href;
const PAGE = () => abs('./');   // (the key of the saved index.html, whichever address opened it)
const STAMPED = /[?&]v=[0-9a-f]{8}(&|$)/;
const PICTURES = 'apex-racing pictures ' + self.registration.scope;
const PICTURE = /\/assets\/[^?#]*\.(?:webp|png|svg|json|glb)$/;   // (svg: the flags, assets/flags; without it none offline)
const SLOW = 4000;
const CHECKED = 'X-Stamp-Checked';   // (a header of a kept copy whose contents were compared with its stamp)

// the local files a page links (scripts, styles, icons, manifest; not in comments) and the app's icons, as full addresses
function linked(html) {
  const out = new Set(EXTRA.map(abs));
  for (const m of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*["']?([^"'\s>]+)/gi))
    if (!/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(m[1])) out.add(abs(m[1]));
  return out;
}

// is this the file the address's stamp names? (as tools/stamp.js counts it: sha256, line ends as \n, the first 8 digits)
async function fits(u, buf) {
  const m = /[?&]v=([0-9a-f]{8})(?:&|$)/.exec(new URL(u).search); if (!m) return true;
  const sum = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b)).slice(0, 4)].map(x => x.toString(16).padStart(2, '0')).join('');
  if (await sum(buf) === m[1]) return true;
  const a = new Uint8Array(buf), b = new Uint8Array(a.length); let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== 13 || a[i + 1] !== 10) b[n++] = a[i];
  return n < a.length && await sum(b.subarray(0, n)) === m[1];
}
const keep = (r, buf) => new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream', [CHECKED]: '1' } });
// a stamped file from the network, checked; the wrong contents: once more past the browser's own cache. right: false when it is still wrong
async function stamped(u, req) {   // (req: the page's own request, sent as it is)
  let r = await fetch(req || u); if (!r.ok) return { r, right: false };
  let buf = await r.arrayBuffer(); if (await fits(u, buf)) return { r: keep(r, buf), right: true };
  const again = await fetch(u, { cache: 'reload' }).catch(() => null);
  if (again && again.ok) { r = again; buf = await r.arrayBuffer(); if (await fits(u, buf)) return { r: keep(r, buf), right: true }; }
  return { r: new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } }), right: false };
}
// a kept copy, and is it right (one kept before the check: checked now; right: kept as checked, wrong: left as it is until the right file replaces it)
async function kept(c, u) {
  const hit = await c.match(u, { ignoreVary: true });
  if (!hit || !STAMPED.test(new URL(u).search) || hit.headers.get(CHECKED)) return { hit, right: !!hit };
  const buf = await hit.arrayBuffer();
  if (!(await fits(u, buf))) return { hit: new Response(buf, { headers: { 'Content-Type': hit.headers.get('Content-Type') || 'application/octet-stream' } }), right: false };
  await c.put(u, keep(hit, buf)).catch(() => { });
  return { hit: keep(hit, buf), right: true };
}
// a stamped file the game asks for: the right kept copy, else the network's; a wrong kept copy only when the network has no right one
async function file(e) {
  const req = e.request, u = req.url, c = await caches.open(CACHE).catch(() => null);
  const { hit, right } = c ? await kept(c, u).catch(() => ({})) : {};
  if (right) return hit;
  try {
    if (!/\.(?:js|css)$/.test(new URL(u).pathname)) { const r = await fetch(req); return r.ok || !hit ? r : hit; }   // (music and videos: asked for in parts, as they are)
    const n = await stamped(u, req);
    if (hit && n.right) e.waitUntil(c.put(u, n.r.clone()).catch(() => { }));   // (in the wrong one's place)
    return n.right || !hit ? n.r : hit;
  } catch (err) { if (hit) return hit; throw err; }   // (no internet)
}

// save a page with everything it links (what is saved already is not fetched again), then drop what it no longer needs.
// One save at a time, so two versions of the page can never mix their files.
let queue = Promise.resolve();
function save(html) {
  queue = queue.then(async () => {
    const c = await caches.open(CACHE), want = linked(html);
    const get = async (u) => {
      if ((await kept(c, u)).right) return;
      if (STAMPED.test(new URL(u).search)) {
        const n = await stamped(u); if (!n.right) throw new Error('not saved: ' + u);   // (still the old file: the next visit tries again)
        await c.put(u, n.r); return;
      }
      const r = await fetch(u);
      if (!r.ok) throw new Error('not saved: ' + u);
      await c.put(u, r);
    };
    const list = [...want];   // (a few at a time: the ~40 MB of files are not all in the memory at once)
    await Promise.all(Array.from({ length: 12 }, async () => { while (list.length) await get(list.shift()); }));
    // (and what the stylesheets name, the fonts: they are fetched only when text needs them, which may be without internet)
    for (const css of [...want].filter(u => /\.css(\?|$)/.test(u))) {
      const r = await c.match(css, { ignoreVary: true }); if (!r) continue;
      for (const m of (await r.text()).matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
        if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(m[1])) continue;
        const u = new URL(m[1], css).href; want.add(u); await get(u);
      }
    }
    await c.put(PAGE(), new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    for (const req of await c.keys()) if (req.url !== PAGE() && !want.has(req.url)) await c.delete(req);
  }).catch(() => { });   // (not complete, e.g. the connection dropped: the previous saved game stays as it was)
  return queue;
}

// a picture of the menu: the kept copy at once (and the network's newest kept for next time), the first time from the network
async function picture(e) {
  const c = await caches.open(PICTURES), hit = await c.match(e.request, { ignoreVary: true });
  const net = fetch(e.request).then((res) => { if (res.ok && res.status === 200) c.put(e.request, res.clone()).catch(() => { }); return res; });
  if (hit) { e.waitUntil(net.catch(() => { })); return hit; }
  return net;
}

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(fetch(PAGE(), { cache: 'no-cache' }).then(r => (r.ok ? r.text().then(save) : null)).catch(() => { }));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// the game's page: the newest from the network (saved for next time), else the saved one
async function page(e) {
  const net = fetch(e.request.url, { cache: 'no-cache' }).then(async (res) => ({ res, html: res.ok ? await res.text() : null }));
  e.waitUntil(net.then(n => (n.html != null ? save(n.html) : null)).catch(() => { }));
  const saved = await caches.match(PAGE(), { ignoreVary: true });
  let n;
  try {
    n = await (saved ? Promise.race([net, new Promise((_, slow) => setTimeout(slow, SLOW))]) : net);
  } catch (_) { return saved || Response.error(); }   // (no network, or too slow while a saved copy exists)
  const type = { 'Content-Type': n.res.headers.get('Content-Type') || 'text/html; charset=utf-8' };
  if (n.html != null) return new Response(n.html, { status: n.res.status, statusText: n.res.statusText, headers: type });
  if (saved && n.res.status >= 500) return saved;   // (the server has a problem: the saved game)
  // (any other answer as it is; a fresh response, so a redirect on the way does not break the navigation)
  return new Response(n.res.body, { status: n.res.status, statusText: n.res.statusText, headers: type });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  const url = new URL(req.url), home = new URL(PAGE()).pathname;
  if (req.mode === 'navigate') {
    if (url.pathname === home || url.pathname === home + 'index.html') e.respondWith(page(e));
    return;
  }
  if (PICTURE.test(url.pathname)) { e.respondWith(picture(e)); return; }
  if (STAMPED.test(url.search)) { e.respondWith(file(e)); return; }
  // anything else (manifest, icons): the network (keeping the saved copy fresh), else the saved copy
  e.respondWith(fetch(req).then((res) => {
    if (res.ok && EXTRA.some(u => abs(u) === url.origin + url.pathname)) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(url.origin + url.pathname, copy))); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true, ignoreVary: true }).then(hit => hit || Response.error())));
});
