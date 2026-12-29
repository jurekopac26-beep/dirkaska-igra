// Test s prijatelji, the counter (server/test-s-prijatelji/; docs/test-s-prijatelji.md): worker.js run in Node against a fake D1 (node:sqlite).
// The clicks (29. 12. 2026): a base of 12. 11. with data and migracija-2.sql (only adds, twice the same, the data untouched, the same table as
// schema.sql); before it the new worker takes clicks and drops them and the overview still opens; a packet kept, sent twice once; the bounds
// (number, count, shape, size, code, origin, a visit not there); the old events as before; the overview's clicks (most used, where a visit
// stopped, the timeline) with everything escaped; brisi-testerja.sql deletes one tester only. No network, invented codes.
//   node tests/tester-streznik.test.js
'use strict';
const fs = require('fs'), path = require('path');
process.removeAllListeners('warning');   // (node:sqlite is experimental in Node 22)
const { DatabaseSync } = require('node:sqlite');
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${!ok && detail ? ' — ' + detail : ''}`); };
const MAPA = path.join(__dirname, '..', 'server', 'test-s-prijatelji'), sql = (f) => fs.readFileSync(path.join(MAPA, f), 'utf8');

function lazniD1(db) {
  const izvedi = (q, v) => ({ results: db.prepare(q).all(...v) });
  const st = (q, v = []) => ({ q, v, bind: (...x) => st(q, x.map((y) => (y === undefined ? null : y))), all: async () => izvedi(q, v), run: async () => izvedi(q, v) });
  return { prepare: (q) => { db.prepare(q); return st(q); }, batch: async (S) => { db.exec('BEGIN'); try { const r = S.map((s) => izvedi(s.q, s.v)); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}

(async () => {
  const W = (await import('data:text/javascript;base64,' + Buffer.from(sql('worker.js')).toString('base64'))).default;
  const KLJUC = 'vzorec-'.repeat(6), O = 'http://localhost:8080';
  // the base before migracija-2: schema.sql without the clicks
  const cela = sql('schema.sql'), stara = cela.slice(0, cela.indexOf('-- the clicks in the menus'));
  const db = new DatabaseSync(':memory:'); db.exec(stara);
  const env = { DB: lazniD1(db), KODE: 'T1, T2,T3', PREGLED: KLJUC };
  const poslji = async (b, origin = O, e = env) => (await W.fetch(new Request('https://stevec.test/e', { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b), headers: origin ? { Origin: origin } : {} }), e)).status;
  const pregled = async (k = KLJUC) => { const r = await W.fetch(new Request('https://stevec.test/p/' + k), env); return { s: r.status, h: await r.text() }; };
  const vrst = (q) => db.prepare(q).all();
  const S1 = 'vzorecobisk1', S2 = 'vzorecobisk2';
  const kl = (...x) => ({ k: 'T1', s: S1, t: 'kliki', kl: x });

  check('old events: start, beat, dirka, end taken (204)', (await poslji({ k: 'T1', s: S1, t: 'start', zig: 'x', naprava: 'telefon', os: 'Android', brskalnik: 'Chrome' })) === 204
    && (await poslji({ k: 't1', s: S1, t: 'beat', cp: 10, cm: 50, cg: 0 })) === 204
    && (await poslji({ k: 'T1', s: S1, t: 'dirka', proga: 'jezero', nacin: 'race', vreme: 'dry', avto: 'Vzorec', trajanje: 61.5, izid: 'odstop', mesto: null, cp: 1, cm: 0, cg: 0 })) === 204
    && (await poslji({ k: 'T1', s: S1, t: 'end', cp: 0, cm: 2, cg: 0 })) === 204);
  check('the base without the table kliki: clicks taken and dropped (204), the overview opens without them', (await poslji(kl([1, 3, 'title', 'act:start']))) === 204
    && await pregled().then((p) => p.s === 200 && /T1/.test(p.h) && !/Kliki v menijih/.test(p.h)));

  const prej = JSON.stringify([vrst('SELECT * FROM seje'), vrst('SELECT * FROM dirke')]);
  db.exec(sql('migracija-2.sql')); db.exec(sql('migracija-2.sql'));
  check('migracija-2.sql: twice without an error, the visits and races untouched', prej === JSON.stringify([vrst('SELECT * FROM seje'), vrst('SELECT * FROM dirke')]));
  check('migracija-2.sql only creates (no ALTER, DROP, UPDATE, DELETE, INSERT)', !/\b(ALTER|DROP|UPDATE|DELETE|INSERT|REPLACE)\b/i.test(sql('migracija-2.sql').replace(/--.*$/gm, '')));
  const nova = new DatabaseSync(':memory:'); nova.exec(cela);
  const obl = (d) => JSON.stringify(d.prepare("SELECT type, name, sql FROM sqlite_master WHERE name LIKE '%kliki%' ORDER BY name").all());
  check('schema.sql makes the same table and index', obl(db) === obl(nova) && obl(db).length > 100);

  const paket = kl([1, 3, 'title', 'act:start'], [2, 8, 'track', 'track:jezero'], [3, 12, 'settings', 'set:quality=high'], [4, 70, 'voznja', 'btn-pause']);
  check('a packet of clicks kept with the code, the second, the screen and the button', (await poslji(paket)) === 204 && vrst('SELECT * FROM kliki ORDER BY n').length === 4
    && JSON.stringify(vrst('SELECT koda, sekunda, zaslon, gumb FROM kliki WHERE n = 3')[0]) === JSON.stringify({ koda: 'T1', sekunda: 12, zaslon: 'settings', gumb: 'set:quality=high' }));
  check('the same packet again: nothing more', (await poslji(paket)) === 204 && vrst('SELECT * FROM kliki').length === 4);
  check('a visit that is not there, or of another code: nothing kept', (await poslji({ ...paket, s: 'nihceobisk' })) === 204 && (await poslji({ ...paket, k: 'T2', kl: [[9, 1, 'title', 'act:start']] })) === 204 && vrst('SELECT * FROM kliki').length === 4);
  const slabo = { 'no list': { ...paket, kl: undefined }, 'an empty list': kl(), 'a text for a list': { ...paket, kl: 'act:start' }, '21 clicks': kl(...Array.from({ length: 21 }, (_, i) => [i + 10, 1, 'title', 'a'])),
    'number 601': kl([601, 1, 'title', 'a']), 'number 0': kl([0, 1, 'title', 'a']), 'a number as text': kl(['5', 1, 'title', 'a']), 'half a second': kl([5, 1.5, 'title', 'a']), 'a second below 0': kl([5, -1, 'title', 'a']),
    'three fields': kl([5, 1, 'title']), 'five fields': kl([5, 1, 'title', 'a', 'b']), 'HTML in the button': kl([5, 1, 'title', '<b>x</b>']), 'a sentence in the button': kl([5, 1, 'title', 'Moje ime je']),
    'an email in the button': kl([5, 1, 'title', 'a@b.si']), 'a button of 41 characters': kl([5, 1, 'title', 'a'.repeat(41)]), 'a screen with a space': kl([5, 1, 'moj zaslon', 'a']), 'an object for a button': kl([5, 1, 'title', { a: 1 }]),
    'one bad of two': kl([5, 1, 'title', 'a'], [6, 1, 'title', '"']) };
  const sl = []; for (const [k, b] of Object.entries(slabo)) { const s = await poslji(b); if (s !== 400) sl.push(k + ' ' + s); }
  check('a wrong shape: 400 (' + Object.keys(slabo).length + ' kinds)', !sl.length, sl.join(', '));
  check('over 2048 characters: 413; an unknown code: 403; another origin or none: 403; not JSON: 400', (await poslji(JSON.stringify(paket) + ' '.repeat(2048))) === 413 && (await poslji({ ...paket, k: 'T9' })) === 403
    && (await poslji(paket, 'https://drugje.example')) === 403 && (await poslji(paket, null)) === 403 && (await poslji('{')) === 400);
  check('... nothing of these kept', vrst('SELECT * FROM kliki').length === 4);
  const poln = kl(...Array.from({ length: 20 }, (_, i) => [600 - i, 86400, 'settings', 'km-film:' + 'a'.repeat(30)]));
  check('the fullest packet the game can make fits (' + JSON.stringify(poln).length + ' characters)', (await poslji(poln)) === 204 && vrst('SELECT * FROM kliki').length === 24);
  db.exec('DELETE FROM kliki WHERE n > 100');
  const pokv = { ...env, DB: { prepare: () => { throw new Error('D1 down'); }, batch: async () => { throw new Error('D1 down'); } } };
  check('a base that fails: 500, nothing else', (await poslji(paket, O, pokv)) === 500);

  // the overview; values as if someone had got past the patterns: escaped
  await poslji({ k: 'T2', s: S2, t: 'start' });
  const ZLO = '<img src=x onerror=alert(1)>', ZLO2 = '"\'><script>alert(2)</script>';
  db.prepare("INSERT INTO kliki VALUES (?, 1, 'T2', 1, 5, ?, ?)").run(S2, ZLO, ZLO2);
  db.prepare("INSERT INTO kliki VALUES (?, 2, 'T2', 1, 6, '__proto__', 'constructor:toString')").run(S2);
  db.prepare("INSERT INTO kliki VALUES (?, 3, 'T2', 1, 7, 'title', ?)").run(S2, 'act:' + ZLO);
  const p = await pregled(), del = (k) => { const i = p.h.indexOf('<h2>' + k + '</h2>'); return p.h.slice(i, p.h.indexOf('</section>', i)); };
  const t1 = del('T1');
  check('the overview of T1: the clicks, the most used, where it stopped, the timeline with the race', p.s === 200 && /Kliki v menijih/.test(t1) && /Najbolj klikano/.test(t1) && /začni \(start\)/.test(t1) && /proga: jezero/.test(t1)
    && /Kje je odnehal/.test(t1) && /Vožnja <b>1×<\/b>/.test(t1) && /Časovnica/.test(t1) && /1:10/.test(t1) && /Konec dirke/.test(t1) && /jezero, odstop/.test(t1), t1);
  check('a hostile value escaped everywhere (no tag, no attribute)', !/<img|<script/i.test(p.h) && !p.h.includes(ZLO2) && p.h.includes('&lt;img src=x onerror=alert(1)&gt;') && p.h.includes('&quot;&#39;&gt;&lt;script&gt;'));
  check('a wrong or no key: 404', (await pregled('napacen')).s === 404 && (await pregled('')).s === 404);
  check('the overview keeps its headers: no-store, noindex', await W.fetch(new Request('https://stevec.test/p/' + KLJUC), env).then((r) => r.headers.get('Cache-Control') === 'no-store' && r.headers.get('X-Robots-Tag') === 'noindex'));

  db.exec(sql('brisi-testerja.sql'));
  const st = () => ['seje', 'dirke', 'kliki'].map((t) => vrst(`SELECT count(*) c FROM ${t} WHERE koda = 'T1'`)[0].c + '/' + vrst(`SELECT count(*) c FROM ${t} WHERE koda = 'T2'`)[0].c).join(' ');
  check('brisi-testerja.sql as it is (T0): deletes nobody', st() === '1/1 1/0 4/3', st());
  db.exec(sql('brisi-testerja.sql').replace(/'T0'/g, "'T1'"));
  check('... with T1: its visits, races and clicks gone, T2 stays', st() === '0/1 0/0 0/3', st());

  console.log(bad ? `\n${bad} od ${n} NAPAK` : `\nVse v redu (${n}).`); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('FAIL test ran through — ' + (e.stack || e)); process.exit(1); });
