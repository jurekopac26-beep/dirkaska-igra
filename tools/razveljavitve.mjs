#!/usr/bin/env node
// Razveljavitve optimizirane kode v brskalniku med dirko. Pogon brskalnika (V8) vročo funkcijo prevede v hitro kodo po tem, kar je v njej
// videl; ko to ne drži več, hitro kodo zavrže (razveljavi), funkcija teče počasi in jo prevede znova. Posamezna razveljavitev je običajna,
// ZANKA pa ne: isto mesto v kodi znova in znova skozi vso dirko pomeni, da funkcija nikoli ne pride do najhitrejše stopnje. Tako je Chromium
// 29. 11., ko so med delom vsi avti dobili isto obliko (na `main` te zanke ni bilo), korak fizike avta (stepCS pri `this.csKs += …`) zavrgel
// 89-krat v eni vožnji tega orodja in korak avta je stal 2- do 2,5-krat več kot po popravku (docs/zatikanje-start.md, »29. 11.«).
// Testi v node tega ne vidijo, ker node te stopnje pogona nima: to orodje gleda pogon v brskalniku samem.
// Odpre igro kot tools/gneca-slicica.mjs (telefon 844×390, avtopilot), pogonu vklopi dnevnik razveljavitev (--log-deopt), pelje dirko
// --sek sekund v pravi zanki igre (z risanjem) in nato --zanka sekund časa dirke v goli zanki (samo fizika), prebere dnevnik od starta dirke
// naprej in razveljavitve sešteje po mestu v kodi (datoteka:vrstica:stolpec) in razlogu. Knjižnice (js/vendor) in zamenjave zanke med tekom
// (OSR, po zasnovi) šteje posebej. Mesto v naši kodi z več kot --meja ponovitvami je zanka: izhodna koda 1. Igre ne spreminja.
//   node tools/razveljavitve.mjs [--proga=spa] [--tekmeci=100] [--sek=30] [--zanka=20] [--meja=40] [--izpis=10] [--dnevnik=mapa]
//   --dnevnik: mapa, v kateri ostane dnevnik pogona (sicer začasna, na koncu pobrisana); GAME_ROOT=pot: igra iz druge mape.
import { serve, launch, openGame, startTrack, ROOT } from '../tests/browser/lib.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const PROGA = arg('proga', 'spa'), TEKMECI = +arg('tekmeci', 100), SEK = +arg('sek', 30), ZANKA = +arg('zanka', 20), MEJA = +arg('meja', 40);
const IZPIS = +arg('izpis', 10), DNEVNIK = arg('dnevnik', '');
const dir = DNEVNIK ? path.resolve(DNEVNIK) : fs.mkdtempSync(path.join(os.tmpdir(), 'razveljavitve-'));
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (f.endsWith('.log')) fs.rmSync(path.join(dir, f));
// one log per engine instance (page, workers): the sizes at the green light are where the race starts in each
const sizes = () => new Map(fs.readdirSync(dir).filter(f => f.endsWith('.log')).map(f => [f, fs.statSync(path.join(dir, f)).size]));

const srv = await serve(), browser = await launch(['--js-flags=--log-deopt,--logfile=' + path.join(dir, 'v8.log')]);
let green, t0 = 0, t1 = 0, napake = [];
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.2,
    rivals: TEKMECI, track: PROGA, sound: 1 }, { width: 844, height: 390 }, { seed: 12345, touch: true });
  await startTrack(page, PROGA);
  await page.evaluate(async () => { if (Render.world && Render.world.landmarkLoad) await Render.world.landmarkLoad; window.__game.autoDrive = true; });
  await page.waitForFunction(() => { const R = window.__game.race; return R && R.state === 'racing'; }, null, { timeout: 600000, polling: 100 });
  green = sizes(); t0 = await page.evaluate(() => window.__game.race.time);
  await page.waitForTimeout(SEK * 1000);
  for (let s = 0; s < ZANKA; s += 5) await page.evaluate((d) => { window.__game.sim(d, true); }, Math.min(5, ZANKA - s));
  t1 = await page.evaluate(() => window.__game.race.time);
  napake = errors;
} finally { await browser.close(); await srv.close(); }

// code-deopt,<time µs>,<size>,<code>,<inlining id>,<script offset>,<kind>,<url:line:col>,<reason>
const mesta = new Map();
let vseh = 0, pred = 0;
for (const [f, size] of sizes()) {
  const from = green && green.has(f) ? green.get(f) : 0, buf = fs.readFileSync(path.join(dir, f));
  pred += buf.subarray(0, from).toString('latin1').split('\n').filter(l => l.startsWith('code-deopt,')).length;
  for (const l of buf.subarray(from, size).toString('latin1').split('\n')) {
    if (!l.startsWith('code-deopt,')) continue;
    const p = l.split(','), kje = (p[7] || '').replace(/^<|>.*$/g, '').replace(/^https?:\/\/[^/]+\//, ''), zakaj = p.slice(8).join(',').trim(), k = kje + '|' + zakaj;
    const m = mesta.get(k) || { kje, zakaj, n: 0, a: Infinity, b: -Infinity };
    m.n++; m.a = Math.min(m.a, +p[1] / 1e6); m.b = Math.max(m.b, +p[1] / 1e6); mesta.set(k, m); vseh++;
  }
}
if (!DNEVNIK) fs.rmSync(dir, { recursive: true, force: true });

const src = new Map();
function koda(kje) {   // the source text at the place (our own files only)
  const m = /^(.*):(\d+):(\d+)$/.exec(kje); if (!m) return '';
  if (!src.has(m[1])) { let t = []; try { t = fs.readFileSync(path.join(ROOT, m[1]), 'utf8').split('\n'); } catch (e) { /* not a file of the game */ } src.set(m[1], t); }
  return ((src.get(m[1])[m[2] - 1] || '').slice(m[3] - 1, m[3] - 1 + 60)).trim();
}
const vsa = [...mesta.values()].sort((x, y) => y.n - x.n), sum = (a) => a.reduce((s, m) => s + m.n, 0);
const osr = vsa.filter(m => /on stack replacement|OSR/.test(m.zakaj)), ostala = vsa.filter(m => !osr.includes(m));
const lib = ostala.filter(m => m.kje.startsWith('js/vendor/')), nasa = ostala.filter(m => m.kje.startsWith('js/') && !lib.includes(m));
const tuja = ostala.filter(m => !lib.includes(m) && !nasa.includes(m));
const vrsta = (m) => `  ${String(m.n).padStart(4)} ×  ${m.kje}  v ${(m.b - m.a).toFixed(1)} s  (${m.zakaj})${koda(m.kje) && !m.kje.startsWith('js/vendor/') ? '  | ' + koda(m.kje) : ''}`;
console.log(`${PROGA}, ${TEKMECI + 1} avtov: dirka ${SEK} s v zanki igre (z risanjem) + ${ZANKA} s v goli zanki (samo fizika), čas dirke ${t0.toFixed(1)} → ${t1.toFixed(1)} s`);
console.log(`razveljavitev med dirko ${vseh} (pred startom ${pred}): naša koda ${sum(nasa)} na ${nasa.length} mestih, knjižnice ${sum(lib)}, ` +
  `zamenjava zanke med tekom (po zasnovi) ${sum(osr)}${tuja.length ? ', drugo ' + sum(tuja) : ''}`);
if (nasa.length) console.log(`največ ponovitev na istem mestu v naši kodi (zanka: nad ${MEJA}):\n` + nasa.slice(0, IZPIS).map(vrsta).join('\n'));
if (lib.length) console.log('knjižnice:\n' + lib.slice(0, 2).map(vrsta).join('\n'));
if (napake.length) console.log('NAPAKE: ' + napake.slice(0, 3).join(' | ').slice(0, 300));
const zanke = nasa.filter(m => m.n > MEJA);
if (!vseh && !pred) { console.log('NI DNEVNIKA: pogon ni zapisal nobene razveljavitve (tudi ob nalaganju ne); dnevnik se ni odprl, meritev ne velja.'); process.exitCode = 2; }
else if (zanke.length) {
  console.log(`ZANKA: ${zanke.map(m => `${m.kje} ${m.n}-krat`).join(', ')}: funkcija se med dirko ne ustali v optimizirani kodi ` +
    '(docs/zatikanje-start.md, »29. 11.«: kako najti vzrok).');
  process.exitCode = 1;
} else console.log(`V REDU: nobeno mesto v naši kodi se med dirko ne ponovi več kot ${MEJA}-krat.`);
