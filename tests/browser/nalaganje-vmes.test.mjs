// Nova izbira proge med nalaganjem (js/game.js, ensureTrack; docs/telefon-start-dirke.md): svet se gradi po korakih, zato lahko sredi gradnje
// pride nov ukaz (dotik, naslednja dirka prijatelja). Velja samo zadnji ukaz: začeta gradnja se konča, nato se zgradi zadnja izbrana proga;
// dirka se nikoli ne začne na prejšnji progi ali v nedokončanem svetu, v prizoru je en sam svet. Telefonski profil (844 × 390, dotik).
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('Nova izbira proge med nalaganjem');
const srv = await serve(), browser = await launch(), phone = { width: 844, height: 390 }, opts = { touch: true, context: { isMobile: true } };
const SET = { track: 'jezero', quality: 'normal', detail: 'low', shadows: 0, camera: 'chase' };
const open = async () => { const o = await openGame(browser, srv.base + '/index.html', SET, phone, opts); await o.page.waitForFunction(() => window.__game && window.__game.screen && Render.world, null, { timeout: 180000 }); return o; };
// zaporedje ukazov: [proga, kdaj], kdaj: 0 takoj, 'gradi' med gradnjo sveta (napis šteje korake), 'dirka' ko dirka steče; vrne vse, kar je bilo videti do dirke
const run = (page, seq, last) => page.evaluate(async ([seq, last]) => {
  const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms)), ld = document.getElementById('loading'), msg = document.getElementById('ld-msg');
  const start = (id) => { g.S.track = id; g.onAction('start'); };
  g.onAction('to-title'); await wait(250); g.onAction('to-track'); await wait(250);
  const seen = [], mid = [], scene = Render.world.root.parent;   // (prizor je ves čas isti)
  for (const [id, when] of seq) {
    if (when === 'gradi') { for (let k = 0; k < 3000 && !/ \d\/\d$/.test(msg.textContent); k++) await wait(20); await wait(60); mid.push(!ld.classList.contains('off') && !g.race); }
    start(id);
  }
  // prvi trenutek, ko dirka je: na kateri progi, ali je svet že cel (toliko predmetov kot na koncu), ali se je dirka še zamenjala
  const count = () => { let n = 0; Render.world.root.traverse(() => { n++; }); return n; };
  let first = null; const t0 = performance.now();
  while (performance.now() - t0 < 150000) {
    if (g.race) { const id = g.race.track.def.id; if (!first) first = { id, n: count(), off: ld.classList.contains('off') }; if (seen[seen.length - 1] !== id) seen.push(id); if (id === last && first && ld.classList.contains('off')) break; }
    await wait(20);
  }
  await wait(1500);
  if (g.race && seen[seen.length - 1] !== g.race.track.def.id) seen.push(g.race.track.def.id);
  // kids: kar je v prizoru poleg avtov (skupine do 60 delov; modeli tekmecev so naključni, zato jih je lahko različno); in: svet, ki ga igra riše, je v prizoru
  const kids = scene.children.filter(c => { let n = 0; c.traverse(() => { n++; }); return !(c.type === 'Group' && c !== Render.world.root && n < 60); }).length;
  return { seen, mid, first, n: count(), kids, in: Render.world.root.parent === scene, off: ld.classList.contains('off') };
}, [seq, last]);

try {
  const A = 'livorno', B = 'pikes';
  // tri neodvisne strani hkrati: čista gradnja proge B (merilo), A in med gradnjo B, B in med gradnjo še enkrat B
  const one = async (seq, last) => { const o = await open(), r = await run(o.page, seq, last); await o.ctx.close(); return { r, errors: o.errors }; };
  const [ref, mix, same] = await Promise.all([one([[B, 0]], B), one([[A, 0], [B, 'gradi']], B), one([[B, 0], [B, 'gradi']], B)]);
  T.check('merilo: pikes brez vmesnega ukaza, dirka teče', ref.r.seen.join() === B && ref.r.off && ref.r.n > 50, JSON.stringify(ref.r));
  T.check('livorno, med gradnjo pikes: dirka samo na pikes, nikoli na livorno', mix.r.mid[0] === true && mix.r.seen.join() === B && mix.r.first.id === B, JSON.stringify(mix.r));
  T.check('livorno, med gradnjo pikes: en sam svet, enak kot brez vmesnega ukaza', mix.r.in && mix.r.n === ref.r.n && mix.r.kids === ref.r.kids, JSON.stringify({ in: mix.r.in, n: [mix.r.n, ref.r.n], kids: [mix.r.kids, ref.r.kids] }));
  T.check('ista proga še enkrat med gradnjo: dirka šele, ko je svet cel in zaslon nalaganja skrit', same.r.mid[0] === true && same.r.seen.join() === B && same.r.first.n === ref.r.n && same.r.first.off, JSON.stringify(same.r));
  T.check('ista proga še enkrat med gradnjo: svet ni zgrajen dvakrat', same.r.in && same.r.kids === ref.r.kids && same.r.n === ref.r.n, JSON.stringify({ in: same.r.in, n: [same.r.n, ref.r.n], kids: [same.r.kids, ref.r.kids] }));
  T.check('brez napak na strani', ![ref, mix, same].some(x => x.errors.length), [ref, mix, same].flatMap(x => x.errors).slice(0, 3).join(' | '));

  // podatki proge (js/data/livorno.js) obvisijo: nova izbira velja takoj, prejšnja se ne začne niti, ko se zahteva konča
  { const { ctx, page, errors } = await open();
    srv.setFail((q) => /js\/data\/livorno\.js/.test(q.url) ? 'hang' : false);
    const r = await run(page, [[A, 0], ['jezero', 0]], 'jezero');
    srv.setFail(null); await page.waitForTimeout(1500);
    const z = await page.evaluate(() => ({ id: window.__game.race && window.__game.race.track.def.id, off: document.getElementById('loading').classList.contains('off'), toast: /ni bilo mogoče naložiti/.test(document.body.innerText) }));
    T.check('podatki proge obvisijo, nova izbira: dirka takoj na novi progi in ostane na njej', r.seen.join() === 'jezero' && z.id === 'jezero' && z.off && !z.toast, JSON.stringify({ r, z }));
    const e = errors.filter(x => !/livorno\.js|Failed to load resource|ERR_/.test(x));
    T.check('brez drugih napak na strani', !e.length, e.slice(0, 3).join(' | '));
    await ctx.close(); }
} finally { await browser.close().catch(() => {}); await srv.close(); }
T.done();
