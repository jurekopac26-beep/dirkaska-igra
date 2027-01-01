/* =========================================================================
   Test s prijatelji: the counter (Cloudflare Worker + D1; docs/test-s-prijatelji.md)
   ---------------------------------------------------------------------------------------------------------------------------
   POST /e      one event of the game (js/tester.js): { k: code, s: visit id, t: 'start' | 'beat' | 'end' | 'dirka', ... }; beat, end and
                dirka carry the seconds seen since the last event on a track, in the menus and in the garage (cp, cm, cg).
                t: 'kliki' (29. 12. 2026, only after a yes of its own): kl = [[number in the visit, seconds since its start, screen, button], ...],
                at most KPAK in a packet and KMAX a visit, short plain names only; a wrong shape: 400, nothing stored. Only for a visit
                that is there under the same code. A base without the table kliki (migracija-2.sql not run): taken and dropped (204).
                Only the codes in the secret KODE (comma separated, e.g. T1,T2,…,T30) are taken, only from the game's origins
                (ORIGINS below). Nothing else is stored: no IP, no cookies, no names (the server's clock gives the times).
   GET  /p/<key> the overview (HTML), only with the secret PREGLED (a long random key); anything else: 404.
   Secrets (never in the repository): KODE, PREGLED. Binding: DB (D1, schema.sql).
   ========================================================================= */
const ORIGINS = [/^https:\/\/jurekopac26-beep\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const TZ = 'Europe/Ljubljana';
const MAX_BODY = 2048, MAX_RACE_S = 6 * 3600;
const KPAK = 20, KMAX = 600, KZASLON = /^[a-z][a-z0-9-]{0,15}$/, KGUMB = /^[\w:.,=#-]{1,40}$/;
const KVSEH = 10000, KOBISKOV = 5, KVRSTIC = 200;   // the overview: the last clicks read, the visits shown click by click a tester, the clicks of one

const okOrigin = (o) => !!o && ORIGINS.some((r) => r.test(o));
const cors = (o) => (okOrigin(o) ? { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : {});
const codes = (env) => new Set(String(env.KODE || '').split(',').map((c) => c.trim().toUpperCase()).filter(Boolean));
const str = (v, n) => (v == null ? null : String(v).replace(/[\u0000-\u001f<>]/g, '').slice(0, n) || null);
const num = (v, lo, hi) => { if (v == null || v === '') return null; const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null; };   // (null stays null: never a default place 1)
const sec = (v) => Math.round(num(v, 0, 900) || 0);   // (seconds seen since the last event: a beat a minute, at most 15 min counted at once)

// a constant-time comparison of the overview key (no early exit on the first different character)
function same(a, b) {
  a = String(a || ''); b = String(b || '');
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0 && b.length >= 32;
}

const brezTabele = (e) => /no such table/i.test(String((e && e.message) || e) + String((e && e.cause && e.cause.message) || ''));

async function event(req, env) {
  const o = req.headers.get('Origin'), h = cors(o);
  if (!okOrigin(o)) return new Response('', { status: 403 });
  const txt = await req.text();
  if (txt.length > MAX_BODY) return new Response('', { status: 413, headers: h });
  let e; try { e = JSON.parse(txt); } catch (_) { return new Response('', { status: 400, headers: h }); }
  const k = str(e && e.k, 8), s = str(e && e.s, 40), t = e && e.t;
  if (!k || !codes(env).has(k.toUpperCase()) || !s || !/^[\w-]{8,40}$/.test(s)) return new Response('', { status: 403, headers: h });
  const koda = k.toUpperCase(), now = Date.now(), db = env.DB;
  const upd = () => db.prepare('UPDATE seje SET zadnji = ?3, s_proga = s_proga + ?4, s_meni = s_meni + ?5, s_garaza = s_garaza + ?6 WHERE id = ?1 AND koda = ?2')
    .bind(s, koda, now, sec(e.cp), sec(e.cm), sec(e.cg));
  if (t === 'start') {
    await db.prepare('INSERT INTO seje (id, koda, zacetek, zadnji, naprava, os, brskalnik, zig) VALUES (?1, ?2, ?3, ?3, ?4, ?5, ?6, ?7) '
      + 'ON CONFLICT(id) DO UPDATE SET zadnji = ?3 WHERE koda = ?2')
      .bind(s, koda, now, str(e.naprava, 12), str(e.os, 24), str(e.brskalnik, 24), str(e.zig, 24)).run();
  } else if (t === 'beat' || t === 'end') {
    await upd().run();
  } else if (t === 'dirka') {
    const izid = ['cilj', 'odstop', 'zapustil'].includes(e.izid) ? e.izid : null;
    await db.batch([
      db.prepare('INSERT INTO dirke (seja, koda, cas, proga, nacin, vreme, avto, trajanje, izid, mesto) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)')
        .bind(s, koda, now, str(e.proga, 32), str(e.nacin, 24), str(e.vreme, 16), str(e.avto, 24), num(e.trajanje, 0, MAX_RACE_S), izid,
          Number.isInteger(e.mesto) ? num(e.mesto, 1, 99) : null),
      upd(),
    ]);
  } else if (t === 'kliki') {
    const kl = e.kl, celo = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
    if (!Array.isArray(kl) || !kl.length || kl.length > KPAK || !kl.every((x) => Array.isArray(x) && x.length === 4 && celo(x[0], 1, KMAX) && celo(x[1], 0, 86400)
      && typeof x[2] === 'string' && KZASLON.test(x[2]) && typeof x[3] === 'string' && KGUMB.test(x[3]))) return new Response('', { status: 400, headers: h });
    try {   // (the key (seja, n): a packet sent twice counts once and a visit never has more than KMAX rows)
      await db.batch(kl.map((x) => db.prepare('INSERT OR IGNORE INTO kliki (seja, n, koda, cas, sekunda, zaslon, gumb) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 '
        + 'WHERE EXISTS (SELECT 1 FROM seje WHERE id = ?1 AND koda = ?3)').bind(s, x[0], koda, now, x[1], x[2], x[3])));
    } catch (err) { if (!brezTabele(err)) throw err; }
  } else return new Response('', { status: 400, headers: h });
  return new Response(null, { status: 204, headers: h });
}

// ---------------- the overview ----------------
const dayFmt = new Intl.DateTimeFormat('sl-SI', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const timeFmt = new Intl.DateTimeFormat('sl-SI', { timeZone: TZ, day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
const day = (ms) => { const p = Object.fromEntries(dayFmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return p.year + '-' + p.month + '-' + p.day; };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const min = (ms) => Math.round(ms / 60000);
const nat = (a, b) => a.localeCompare(b, 'en', { numeric: true });

// the clicks: the screens' and the kinds' names in Slovenian (a name not here is shown as it came)
const ZASLONI = { title: 'Naslovnica', track: 'Izbira proge', car: 'Izbira avta', upg: 'Nadgradnje', settings: 'Nastavitve', ctrl: 'Krmiljenje', career: 'Kariera', champ: 'Prvenstvo', chal: 'Izziv',
  school: 'Avtošola', stats: 'Statistika', board: 'Lestvice', online: 'Spletna igra', lp: 'Prijatelji', prvi: 'Prvič na cesti', photo: 'Foto', pause: 'Premor', over: 'Konec igre', results: 'Rezultati',
  voznja: 'Vožnja', garaza: 'Garaža', igra: 'Igra ali ponovitev' };
const VRSTE = { track: 'proga', t: 'proga', race: 'dirkaj', sel: 'izberi progo', car: 'avto', col: 'barva', cat: 'razred avtov', set: 'nastavitev', upg: 'nadgradnja', lv: 'stopnja nadgradnje', mis: 'misija',
  zb: 'zabava', zbm: 'zabava', board: 'lestvica', champ: 'prvenstvo', lesson: 'lekcija', tile: 'del v garaži', mact: 'garaža', tab: 'zavihek', gumb: 'gumb brez imena', napake: 'orodje za napake' };
const DEJANJA = { start: 'začni', single: 'posamezna dirka', career: 'kariera', resume: 'nadaljuj', restart: 'znova', retire: 'odstopi', garage: 'garaža', replay: 'ponovitev', back: 'nazaj',
  'to-title': 'na naslovnico', 'to-track': 'na izbiro proge', 'to-car': 'na izbiro avta', 'to-settings': 'v nastavitve', 'to-career': 'v kariero', 'to-champ': 'v prvenstvo', 'to-chal': 'v izziv', 'to-online': 'v spletno igro',
  'to-upg': 'v nadgradnje', 'to-school': 'v avtošolo', 'to-board': 'na lestvice', 'settings-done': 'nastavitve končane', 'close-sheet': 'zapri list', fullscreen: 'celoten zaslon', 'rp-exit': 'zapri ponovitev',
  'champ-quit': 'zapusti prvenstvo', 'car-garage': 'v garažo', 'upg-done': 'nadgradnje končane', modes: 'načini', 'ctrl-done': 'krmiljenje končano',
  'car-next': 'naslednji avto', 'car-prev': 'prejšnji avto', 'btn-pause': 'premor', 'btn-retire': 'odstopi', 'btn-rescue': 'na progo' };
const ima = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
const zaslonIme = (z) => ima(ZASLONI, z) || String(z);
function gumbIme(g) {
  g = String(g); const i = g.indexOf(':'), p = i < 0 ? g : g.slice(0, i), v = i < 0 ? '' : g.slice(i + 1);
  if (p[0] === '#') return ima(DEJANJA, p.slice(1)) || g;
  if (p === 'act') { const d = ima(DEJANJA, v); return d ? d + ' (' + v + ')' : v || 'dejanje'; }
  return (ima(VRSTE, p) || p) + (v ? ': ' + v : '');
}
const ura = (s) => { s = Math.max(0, Math.round(s) || 0); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
async function klikiVsi(env) {   // (the newest KVSEH, oldest first; no table yet: none)
  try { return (await env.DB.prepare('SELECT seja, n, koda, cas, sekunda, zaslon, gumb FROM kliki ORDER BY cas DESC, seja, n DESC LIMIT ' + KVSEH).all()).results.reverse(); }
  catch (e) { if (brezTabele(e)) return []; throw e; }
}
function klikiHtml(t, tab, td) {
  const O = t.obiski.filter((v) => v.kliki.length); if (!O.length) return '';
  const G = new Map(), Z = new Map();
  for (const v of O) {
    v.kliki.sort((a, b) => a.n - b.n);
    for (const x of v.kliki) { const k = x.zaslon + ' ' + x.gumb, g = G.get(k) || G.set(k, { x, n: 0, o: new Set() }).get(k); g.n++; g.o.add(v); }
    const z = v.kliki[v.kliki.length - 1].zaslon; Z.set(z, (Z.get(z) || 0) + 1);
  }
  const zadnjaDirka = (v) => { const r = v.vse[v.vse.length - 1]; return r ? [r.proga || '?', r.izid].filter(Boolean).join(', ') : '—'; };
  let h = '<h3>Kliki v menijih</h3>' + tab(['Najbolj klikano', 'Zaslon', '#Klikov', '#Obiskov'], [...G.values()].sort((a, b) => b.n - a.n).slice(0, 15)
    .map((g) => '<tr>' + td(esc(gumbIme(g.x.gumb))) + td(esc(zaslonIme(g.x.zaslon))) + td(g.n, 1) + td(g.o.size, 1) + '</tr>'));
  h += '<div>Kje je odnehal (zaslon zadnjega klika): ' + [...Z.entries()].sort((a, b) => b[1] - a[1]).map(([z, n]) => esc(zaslonIme(z)) + ' <b>' + n + '×</b>').join(' · ') + '</div>';
  const Zad = O.slice(-10).reverse();
  h += tab(['Obisk', '#Klikov', 'Zadnji klik', 'Zaslon', '#Ob', '#Konec', 'Zadnja dirka'], Zad.map((v) => { const x = v.kliki[v.kliki.length - 1];
    return '<tr>' + td(esc(timeFmt.format(new Date(v.zacetek)))) + td(v.kliki.length, 1) + td(esc(gumbIme(x.gumb))) + td(esc(zaslonIme(x.zaslon))) + td(ura(x.sekunda), 1) + td(ura(v.ms / 1000), 1) + td(esc(zadnjaDirka(v))) + '</tr>'; }));
  for (const v of Zad.slice(0, KOBISKOV)) {
    const V = v.kliki.slice(-KVRSTIC).map((x) => ({ s: x.sekunda, z: zaslonIme(x.zaslon), g: gumbIme(x.gumb) }))
      .concat(v.vse.map((r) => ({ s: (r.cas - v.zacetek) / 1000, z: 'Konec dirke', g: [r.proga || '?', r.avto, r.izid].filter(Boolean).join(', '), d: 1 }))).sort((a, b) => a.s - b.s);
    h += '<details><summary>Časovnica ' + esc(timeFmt.format(new Date(v.zacetek))) + ' · ' + v.kliki.length + ' klikov' + (v.kliki.length > KVRSTIC ? ' (zadnjih ' + KVRSTIC + ')' : '') + '</summary>'
      + tab(['#Čas', 'Zaslon', 'Klik'], V.map((x) => '<tr' + (x.d ? ' class="mut"' : '') + '>' + td(ura(x.s), 1) + td(esc(x.z)) + td(esc(x.g)) + '</tr>')) + '</details>';
  }
  return h;
}

async function overview(env) {
  const [S, D, K] = await Promise.all([
    env.DB.prepare('SELECT id, koda, zacetek, zadnji, naprava, os, brskalnik, zig, s_proga, s_meni, s_garaza FROM seje ORDER BY zacetek').all(),
    env.DB.prepare('SELECT seja, koda, cas, proga, nacin, vreme, avto, trajanje, izid, mesto FROM dirke ORDER BY cas').all(),
    klikiVsi(env),
  ]);
  const T = new Map(), nic = () => ({ ms: 0, seje: 0, dirke: 0, p: 0, m: 0, g: 0 });
  const get = (k) => T.get(k) || T.set(k, Object.assign(nic(), { koda: k, zadnji: 0, proge: new Map(), avti: new Map(), dnevi: new Map(), naprave: new Set(), obiski: [], vse: [] })).get(k);
  const dan = (t, d) => t.dnevi.get(d) || t.dnevi.set(d, nic()).get(d);
  const obisk = new Map();
  for (const s of S.results) {
    const t = get(s.koda), ms = Math.max(0, s.zadnji - s.zacetek), d = dan(t, day(s.zacetek));
    const p = s.s_proga || 0, m = s.s_meni || 0, g = s.s_garaza || 0;
    t.zadnji = Math.max(t.zadnji, s.zadnji);
    for (const o of [t, d]) { o.ms += ms; o.seje++; o.p += p; o.m += m; o.g += g; }
    t.naprave.add([s.naprava, s.os, s.brskalnik].filter(Boolean).join(' · '));
    const v = { zacetek: s.zacetek, ms, p, m, g, naprava: [s.naprava, s.os].filter(Boolean).join(' · '), dirke: 0, vse: [], kliki: [] }; t.obiski.push(v); obisk.set(s.id, v);
  }
  for (const r of D.results) {
    const t = get(r.koda), sek = r.trajanje || 0;
    const p = t.proge.get(r.proga) || t.proge.set(r.proga, { n: 0, s: 0 }).get(r.proga); p.n++; p.s += sek;
    const a = t.avti.get(r.avto || '') || t.avti.set(r.avto || '', { n: 0, s: 0 }).get(r.avto || ''); a.n++; a.s += sek;
    dan(t, day(r.cas)).dirke++; t.dirke++; t.zadnji = Math.max(t.zadnji, r.cas); t.vse.push(r);
    const v = obisk.get(r.seja); if (v) { v.dirke++; v.vse.push(r); }
  }
  for (const x of K) { const v = obisk.get(x.seja); if (v) v.kliki.push(x); }
  const rows = [...T.values()].sort((a, b) => nat(a.koda, b.koda));
  const vse = codes(env), brez = [...vse].filter((k) => !T.has(k)).sort(nat);
  const sum = rows.reduce((a, t) => a + t.ms, 0);
  const mn = (s) => Math.round(s / 60), td = (v, n) => '<td' + (n ? ' class="n"' : '') + '>' + v + '</td>';
  const tab = (head, body) => '<table><tr>' + head.map((x) => '<th' + (x[0] === '#' ? ' class="n">' + x.slice(1) : '>' + x) + '</th>').join('') + '</tr>' + body.join('') + '</table>';
  let h = '<!doctype html><html lang="sl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<meta name="robots" content="noindex,nofollow"><title>Test s prijatelji</title><style>'
    + ':root{color-scheme:light dark;--bg:#fff;--fg:#14181f;--mut:#667;--line:#dde;--card:#f6f7f9}'
    + '@media (prefers-color-scheme:dark){:root{--bg:#0f1217;--fg:#e8eaef;--mut:#9aa;--line:#2a3039;--card:#171b22}}'
    + 'body{margin:0;padding:16px;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,sans-serif}h1{font-size:20px;margin:0 0 4px}'
    + '.mut{color:var(--mut)}section{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:12px 0;overflow-x:auto}'
    + 'h2{font-size:17px;margin:0 0 6px}h3{font-size:15px;margin:12px 0 0}table{border-collapse:collapse;width:100%;font-size:14px;margin:6px 0}td,th{text-align:left;padding:3px 8px 3px 0;border-bottom:1px solid var(--line);white-space:nowrap}'
    + 'th{font-weight:600}td.n,th.n{text-align:right}details{margin-top:6px}summary{cursor:pointer}</style></head><body>'
    + '<h1>Test s prijatelji</h1><div class="mut">Testerjev z igranjem: ' + rows.length + ' od ' + vse.size + ' · skupaj ' + min(sum) + ' min · čas po Ljubljani'
    + ' · »Na progi / V meniju / V garaži« = minute, ko je bila igra vidna (štetje od 12. 11. zvečer) · kliki od 29. 12., samo po posebni privolitvi' + (K.length >= KVSEH ? ' (zadnjih ' + KVSEH + ')' : '') + '</div>';
  for (const t of rows) {
    h += '<section><h2>' + esc(t.koda) + '</h2><div>Zadnjič: <b>' + esc(timeFmt.format(new Date(t.zadnji))) + '</b> · skupaj <b>' + min(t.ms) + ' min</b> · obiskov '
      + t.seje + ' · dirk ' + t.dirke + '</div><div>Na progi <b>' + mn(t.p) + ' min</b> · v meniju <b>' + mn(t.m) + ' min</b> · v garaži <b>' + mn(t.g) + ' min</b></div>'
      + '<div class="mut">' + esc([...t.naprave].filter(Boolean).join(' | ')) + '</div>';
    const A = [...t.avti.entries()].sort((a, b) => b[1].n - a[1].n || b[1].s - a[1].s);
    if (A.length) h += tab(['Avto', '#Dirk', '#Min'], A.map(([a, v]) => '<tr>' + td(esc(a || '—')) + td(v.n, 1) + td(mn(v.s), 1) + '</tr>'));
    const P = [...t.proge.entries()].sort((a, b) => b[1].s - a[1].s);
    if (P.length) h += tab(['Proga', '#Dirk', '#Min'], P.map(([p, v]) => '<tr>' + td(esc(p || '?')) + td(v.n, 1) + td(mn(v.s), 1) + '</tr>'));
    h += tab(['Dan', '#Skupaj', '#Proga', '#Meni', '#Garaža', '#Obiskov', '#Dirk'], [...t.dnevi.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([d, v]) => '<tr>' + td(d) + td(min(v.ms), 1) + td(mn(v.p), 1) + td(mn(v.m), 1) + td(mn(v.g), 1) + td(v.seje, 1) + td(v.dirke, 1) + '</tr>'));
    h += '<details><summary>Obiski (zadnjih 30, minute)</summary>' + tab(['Začetek', '#Skupaj', '#Proga', '#Meni', '#Garaža', '#Dirk', 'Naprava'],
      t.obiski.slice(-30).reverse().map((v) => '<tr>' + td(esc(timeFmt.format(new Date(v.zacetek)))) + td(min(v.ms), 1) + td(mn(v.p), 1) + td(mn(v.m), 1) + td(mn(v.g), 1)
        + td(v.dirke, 1) + td(esc(v.naprava)) + '</tr>')) + '</details>';
    if (t.vse.length) h += '<details><summary>Dirke (zadnjih 50)</summary>' + tab(['Kdaj', 'Proga', 'Avto', 'Način', 'Vreme', '#Min', 'Izid', '#Mesto'],
      t.vse.slice(-50).reverse().map((r) => '<tr>' + td(esc(timeFmt.format(new Date(r.cas)))) + td(esc(r.proga)) + td(esc(r.avto || '—')) + td(esc(r.nacin)) + td(esc(r.vreme))
        + td(r.trajanje == null ? '' : (r.trajanje / 60).toFixed(1), 1) + td(esc(r.izid)) + td(r.mesto == null ? '—' : r.mesto, 1) + '</tr>')) + '</details>';
    h += klikiHtml(t, tab, td) + '</section>';
  }
  if (brez.length) h += '<p class="mut">Še brez igranja: ' + esc(brez.join(', ')) + '</p>';
  return new Response(h + '</body></html>', { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' } });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), o = req.headers.get('Origin');
    try {
      if (u.pathname === '/e') {
        if (req.method === 'OPTIONS') return new Response(null, { status: okOrigin(o) ? 204 : 403, headers: cors(o) });
        if (req.method === 'POST') return await event(req, env);
      }
      if (req.method === 'GET' && u.pathname.startsWith('/p/') && same(u.pathname.slice(3), env.PREGLED)) return await overview(env);
    } catch (_) { return new Response('', { status: 500, headers: cors(o) }); }
    return new Response('', { status: 404 });
  },
};
