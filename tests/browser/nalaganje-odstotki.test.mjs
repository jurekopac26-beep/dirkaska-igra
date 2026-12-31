// Odstotki na nalagalnem zaslonu (js/nalaganje.js, K1844) v igri: zagon, izbira proge, hitri vstop s previjanjem, še en zagon. Pri vsakem nalaganju
// številka samo raste, vidnih je več vmesnih vrednosti, zadnja vidna je 100, nato zaslon izgine; ob napaki odstotkov ni. Slovensko »42 %«, angleško »42%«.
// @run 60 s
// @run with ^js/(nalaganje|nalozi-podatke|lang)\.js$
import { serve, launch, checker, PROGA } from './lib.mjs';

const T = checker('Odstotki nalaganja');
const srv = await serve(), browser = await launch();
// vsaka narisana sličica: kaj piše na zaslonu (null: skrit); vsako nalaganje svoj seznam
const SPY = () => { window.NAL = [[]]; const go = () => { const l = document.getElementById('loading'), e = document.getElementById('ld-pct');
  if (l && e) { const on = getComputedStyle(l).display !== 'none', A = NAL[NAL.length - 1]; if (on) { if (A[A.length - 1] !== e.textContent) A.push(e.textContent); } else if (A.length) NAL.push([]); } requestAnimationFrame(go); }; go(); };
const open = async (url, set) => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(SPY); await page.addInitScript((s) => { if (!localStorage.getItem('tdgp-settings')) localStorage.setItem('tdgp-settings', s); }, JSON.stringify({ track: PROGA, detail: 'low', shadows: 0, quality: 'normal', camera: 'chase', ...set })); await page.goto(srv.base + url); return { ctx, page, errors }; };
const skrit = (page) => page.waitForFunction(() => window.__game && NAL.length > 1 && !NAL[NAL.length - 1].length, null, { timeout: 180000 });
const vzemi = (page) => page.evaluate(() => { const r = NAL.filter(a => a.length); NAL = [[]]; return r; });
const num = (A) => A.filter(x => x).map(x => +x.replace(/\s*%$/, ''));
const dobro = (R, min) => { if (R.length !== 1) return false; const L = num(R[0]); return L.length >= min && L.every((v, i) => Number.isInteger(v) && (!i || v > L[i - 1])) && L[L.length - 1] === 100; };

try {
  const igra = async () => { const { ctx, page, errors } = await open('/index.html');
    await skrit(page); const a = await vzemi(page);
    T.check('prvi zagon: raste, več vmesnih, konča s 100, en sam zaslon', dobro(a, 8), JSON.stringify(a));
    T.check('slovenski zapis s presledkom', a.length && a[0].filter(x => x).every(x => /^\d+ %$/.test(x)), JSON.stringify(a[0]));
    const start = async (id) => { await page.evaluate((id) => { __game.S.track = id; __game.onAction('start'); }, id); await page.waitForFunction((id) => __game.race && __game.race.track.def.id === id, id, { timeout: 180000 }); await skrit(page); const r = await vzemi(page), t = await page.evaluate(() => document.getElementById('ld-msg').textContent); await page.evaluate(() => __game.onAction('to-title')); return { r, t }; };
    const b = await start('livorno'); T.check('izbira proge s podatki (livorno): raste, več vmesnih, konča s 100', dobro(b.r, 10), JSON.stringify(b.r));
    T.check('napis brez števca korakov', !/\d\/\d/.test(b.t), b.t);
    const c = await start(PROGA); T.check('druga proga: začne znova pri malo, raste do 100', dobro(c.r, 3) && num(c.r[0])[0] < 30, JSON.stringify(c.r));
    const m = await page.evaluate(() => JSON.parse(localStorage.getItem('tdgp-nalaganje'))); T.check('časi te naprave so shranjeni za naslednjič', m && m.p.livorno > 0 && m.d.sencila > 0 && m.n > 100, JSON.stringify(m));
    await page.reload(); await skrit(page); const d = await vzemi(page); T.check('drugi zagon s shranjenimi časi: raste do 100', dobro(d, 8), JSON.stringify(d));
    T.check('brez napak na strani', !errors.length, errors.slice(0, 3).join(' | ')); await ctx.close(); };
  const hitri = async () => { const { ctx, page, errors } = await open('/index.html?proga=toskana&t=4', { lang: 'en' });
    await page.waitForFunction(() => window.__game && __game.quick && __game.quick.done, null, { timeout: 180000 }); await skrit(page); const a = await vzemi(page);
    T.check('hitri vstop: zagon, proga in previjanje kot eno nalaganje, raste do 100', dobro(a, 8), JSON.stringify(a));
    T.check('angleški zapis brez presledka', a.length && /^\d+%$/.test(a[0][a[0].length - 1]), JSON.stringify(a[0] && a[0].slice(-3)));
    T.check('hitri vstop: brez napak na strani', !errors.length, errors.slice(0, 3).join(' | ')); await ctx.close(); };
  const napaka = async () => { srv.setFail((q) => /js\/data\/livorno\.js/.test(q.url) ? 404 : false); const { ctx, page } = await open('/index.html', { track: 'livorno' });
    await page.waitForFunction(() => /ni bilo mogoče/.test(document.getElementById('ld-msg').textContent), null, { timeout: 120000 }); const p = await page.evaluate(() => document.getElementById('ld-pct').textContent); srv.setFail(null);
    T.check('proga se ne naloži: sporočilo brez odstotkov', p === '', JSON.stringify(p)); await ctx.close(); };
  await napaka(); await Promise.all([igra(), hitri()]);
} finally { await browser.close().catch(() => {}); await srv.close(); }
T.done();
