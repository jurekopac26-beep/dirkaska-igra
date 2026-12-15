// A separate, playable test copy of the branch physics-test-v1 (Fizika Test V1). Not the game's production.
// It serves exactly the files of ONE commit of the game's public repository (pinned by its full id, COMMIT), the same set of files the
// published game has (tools/predogled.mjs, GAME), and nothing else. The two pages the publish step stamps (tools/stamp.js: index.html,
// garaza.html) come from the built copy, inside this script. No player data is kept on the server: settings and records stay in the
// browser, under this address only.
import indexHtml from './site/index.html';
import garazaHtml from './site/garaza.html';
import INFO from './info.json';

const UPSTREAM = 'https://raw.githubusercontent.com/' + INFO.repo + '/' + INFO.commit + '/';
// the published game's root files and folders (tools/predogled.mjs, GAME)
const ROOT_FILES = new Set(['index.html', 'garaza.html', 'temni-nacin.html', 'zasebnost.html', 'privacy.html', 'sw.js', 'manifest.webmanifest']);
const ROOT_DIRS = new Set(['js', 'css', 'assets', 'fonts', 'icons']);
const BUILT = { 'index.html': indexHtml, 'garaza.html': garazaHtml };
const TYPES = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json; charset=utf-8', webmanifest: 'application/manifest+json; charset=utf-8', svg: 'image/svg+xml', txt: 'text/plain; charset=utf-8',
  webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', ico: 'image/x-icon',
  webm: 'video/webm', mp4: 'video/mp4', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav',
  glb: 'model/gltf-binary', woff2: 'font/woff2', woff: 'font/woff', wasm: 'application/wasm',
};
const NOINDEX = 'noindex, nofollow';   // a test build: search engines stay away

const base = (extra) => Object.assign({ 'X-Robots-Tag': NOINDEX, 'X-Test-Build': INFO.branch + ' ' + INFO.commit.slice(0, 7) }, extra);
const text = (body, status, type, extra) => new Response(body, { status, headers: base(Object.assign({ 'Content-Type': type || 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' }, extra)) });

// /nova: a help of this test address only (not a file of the game). It sets the game's own setting Nastavitve → Fizika vožnje to Nova in
// this browser, for this address, as the button in the settings does (tdgp-settings, phys), then opens the game.
const NOVA_PAGE = `<!doctype html><html lang="sl"><meta charset="utf-8"><meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Fizika Test V1</title>
<body style="font: 16px system-ui, sans-serif; background: #10151c; color: #e8edf2; padding: 24px">
<p>Fizika Test V1: nastavljam »Fizika vožnje: Nova« in odpiram igro …</p>
<script>
try {
  var j = JSON.parse(localStorage.getItem('tdgp-settings') || 'null') || {};
  j.phys = 'nova';
  localStorage.setItem('tdgp-settings', JSON.stringify(j));
} catch (_) { }
location.replace('./' + location.search);
</script>
<noscript><p>Brez skript: odpri <a href="./">igro</a> in izberi Nastavitve → Fizika vožnje: Nova.</p></noscript></body></html>`;

function etagOf(s) {   // a weak tag of a built page: its length and a simple hash (the page changes only with a new publish)
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return 'W/"' + s.length.toString(16) + '-' + (h >>> 0).toString(16) + '"';
}

async function upstream(path, request, tries) {
  const h = new Headers();
  for (const k of ['range', 'if-none-match', 'if-range']) { const v = request.headers.get(k); if (v) h.set(k, v); }
  let r = null;
  for (let i = 0; i < tries; i++) {
    // a pinned commit never changes: its files may be kept at the edge; errors are never kept
    r = await fetch(UPSTREAM + path, { method: request.method, headers: h, redirect: 'manual', cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 86400, '300-599': 0 } } });
    if (r.status < 429 || (r.status > 429 && r.status < 500)) return r;
    if (i + 1 < tries) { try { await r.body?.cancel(); } catch (_) { } await new Promise((ok) => setTimeout(ok, 250 * (i + 1))); }
  }
  return r;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return text('Method not allowed', 405, null, { Allow: 'GET, HEAD' });
    let path;
    try { path = decodeURIComponent(url.pathname).replace(/^\/+/, ''); } catch (_) { return text('Bad request', 400); }
    if (path === '') path = 'index.html';
    if (path === 'robots.txt') return text('User-agent: *\nDisallow: /\n', 200);
    if (path === 'razlicica.json') return text(JSON.stringify(INFO, null, 1) + '\n', 200, TYPES.json);
    if (path === 'nova') return text(NOVA_PAGE, 200, TYPES.html);
    // only the published game's files: plain names, no way out of the folders
    const seg = path.split('/');
    if (!/^[A-Za-z0-9._\/-]+$/.test(path) || seg.some((s) => s === '' || s === '.' || s === '..') || !(seg.length === 1 ? ROOT_FILES.has(path) : ROOT_DIRS.has(seg[0])))
      return text('Not found', 404);
    const ext = (/\.([A-Za-z0-9]+)$/.exec(path) || [, ''])[1].toLowerCase();
    const type = TYPES[ext] || 'application/octet-stream';

    if (path in BUILT) {   // the stamped pages
      const body = BUILT[path], tag = etagOf(body);
      const hd = base({ 'Content-Type': type, 'Cache-Control': 'no-cache', ETag: tag });
      if (request.headers.get('if-none-match') === tag) return new Response(null, { status: 304, headers: hd });
      return new Response(request.method === 'HEAD' ? null : body, { status: 200, headers: hd });
    }

    let r;
    try { r = await upstream(path, request, 3); } catch (e) { return text('Upstream error', 502); }
    if (r.status === 404) return text('Not found', 404);
    if (r.status !== 200 && r.status !== 206 && r.status !== 304 && r.status !== 416) {
      try { await r.body?.cancel(); } catch (_) { }
      return text('Upstream answered ' + r.status, r.status === 429 ? 503 : 502, null, { 'Retry-After': '2' });
    }
    // the page and the service worker always asked for anew, the rest as the published game's host does it (ten minutes)
    const hd = base({ 'Content-Type': type, 'Cache-Control': ext === 'html' || path === 'sw.js' ? 'no-cache' : 'public, max-age=600' });
    for (const k of ['etag', 'content-range', 'accept-ranges']) { const v = r.headers.get(k); if (v) hd[k] = v; }
    // the length only of a body passed on as it came (a compressed one is unpacked here and packed again at the edge)
    if (!r.headers.get('content-encoding')) { const v = r.headers.get('content-length'); if (v) hd['content-length'] = v; }
    return new Response(request.method === 'HEAD' || r.status === 304 ? null : r.body, { status: r.status, headers: hd });
  },
};
