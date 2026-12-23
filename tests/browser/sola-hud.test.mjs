// Šola vožnje T12 (the HUD, the map, the results): the drive's own HUD (js/sola/hud.js, css/sola.css) shows in the school's drive and
// goes on its exit; a normal race (Jezero) has no school element. A mock part (8 tasks with their points, the state ctx.state.vodenje /
// stebricki / dirka) stands for T6, T8 and T10. The map draws the path and the player (its red arrow); the results (js/sola/izid.js) show
// the 8 tasks' points, the total and the grade; Nazaj goes to the Šola vožnje screen, Ponovi starts the drive again.
//   node tests/browser/sola-hud.test.mjs
import { serve, launch, openGame, startTrack, simulate, checker } from './lib.mjs';

const T = checker('sola-hud');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', track: 'jezero', line: 0, autoGas: 0 }, { width: 1280, height: 720 });
  const act = (a) => page.evaluate((a) => window.__game.onAction(a, document.querySelector('[data-act="' + a + '"]')), a);
  const school = () => page.evaluate(() => ({ hud: !!document.getElementById('sola-hud'), body: document.body.classList.contains('sola-voz'), izid: !!document.getElementById('sola-izid') }));

  // 1. a normal race: no school element
  await startTrack(page, 'jezero');
  await simulate(page, 1);
  const n0 = await school();
  T.check('a normal race (Jezero): no school HUD, no body class, no results', !n0.hud && !n0.body && !n0.izid, JSON.stringify(n0));
  await act('to-title');

  // 2. the mock part: 8 tasks, the state the other themes write
  await page.evaluate(() => {
    const names = ['Speljevanje', 'Slalom med stebrički', 'Zaviranje na črti', 'Vzvratno parkiranje', 'Krog po stezi', 'Prehitevanje', 'Križišče', 'Dirka po mestu'];
    window.__end = false;
    const done = names.map((n, i) => ({ st: i + 1, id: 'm' + i, ime: n, pts: [10, 8, 9, 6, 10, 7, 9, 5][i], max: 10, txt: 'ok' }));
    // (the mock's own tasks score 1 of 1: the results must take T6's opravljene, 64 / 80, not these, 8 / 8)
    // (in a tree with T6 its part vodenje writes the real state every step: out for this test, the mock stands for it)
    for (let i = Sola.parts.length - 1; i >= 0; i--) if (Sola.parts[i].id === 'vodenje') Sola.parts.splice(i, 1);
    Sola.add({ id: 'mock', tasks: names.map((n, i) => ({ id: 't' + i, ime: n, score: () => ({ pts: 1, max: 1 }) })), over: () => window.__end,
      step(dt, P, ctx) { const S = ctx.state, T = ctx.track, s = (P.q ? P.q.s : 0) + 22, j = Math.max(0, Math.min(T.N - 1, Math.round(s / T.len * (T.N - 1))));
        const K = window.__mk || {};   // (4c: the race's task and its place, set by the test)
        S.vodenje = { naloga: K.naloga || 2, n: 8, id: K.id || 'm1', ime: 'Slalom med stebrički', navodilo: 'Zavij levo med prvima stebričkoma', ico: 'L', napredek: .4, tocke: 18, max: 20, cas: 3,
          cilj: { x: T.px[j], z: T.pz[j], r: 3.3 }, razdalja: 22, krog: 1, krogov: 3, lokacija: 2, puscice: 2, sporocilo: { txt: 'Lokacija 2 dosežena', t: Math.floor(ctx.t / 2) * 2 },
          opravljene: done.slice(0, window.__n || 1), konec: false };
        S.stebricki = { zbiti: 1, vseh: 12 }; S.dirka = { mesto: K.mesto || 2, vseh: K.vseh || 4, odstevanje: 0, doCilja: 640, napredek: .35 }; } });
  });

  // 3. the school's drive: the HUD with the task, the chips, the race bar and the map
  await act('to-school');
  const card = await page.evaluate(() => new Promise((res) => { const im = document.querySelector('#school-list .sola-card .sola-pic'); if (!im) return res({ none: true });
    const out = () => res({ src: im.getAttribute('src'), w: im.naturalWidth, h: im.naturalHeight, shown: im.getBoundingClientRect().width });
    if (im.complete) out(); else { im.onload = out; im.onerror = out; setTimeout(out, 5000); } }));
  T.check('T13: the school card shows its thumbnail (assets/tracks/sola.webp, 820×690)', card.src === 'assets/tracks/sola.webp' && card.w === 820 && card.h === 690 && card.shown > 40, JSON.stringify(card));
  await act('sola-go');
  await page.waitForFunction(() => window.__game.race && window.__game.race.track.def.id === 'sola' && window.__game.phase === 'racing', null, { timeout: 120000 });
  await simulate(page, 2);
  await page.waitForTimeout(200);
  const h = await page.evaluate(() => { const q = (s) => document.querySelector('#sola-hud ' + s), tx = (s) => (q(s) || {}).textContent || '';
    const vis = (s) => { const e = q(s); return !!e && !e.classList.contains('sola-off') && e.getBoundingClientRect().width > 0; };
    return { toast: vis('.sola-toast') ? tx('.sola-toast') : '', hud: !!document.getElementById('sola-hud'), body: document.body.classList.contains('sola-voz'), name: tx('.sola-name'), n: tx('.sola-n'), pts: tx('.sola-pts'),
      posts: tx('.sola-posts'), kr: tx('.sola-kr'), place: tx('.sola-place'), task: vis('.sola-task'), race: vis('.sola-race'), map: vis('.sola-map'),
      gameMap: (() => { const m = document.getElementById('h-map'); return !!m && getComputedStyle(m).display !== 'none'; })() }; });
  T.check('the school drive: the HUD and the body class are there', h.hud && h.body, JSON.stringify(h));
  T.check('the task panel: the name, Naloga 2/8, the points', h.task && h.name.includes('Slalom') && /2\s*\/\s*8/.test(h.n) && /18/.test(h.pts), JSON.stringify(h));
  T.check('the posts counter 1/12 and the race position 2/4', /1\s*\/\s*12/.test(h.posts) && h.race && /2\s*\/\s*4/.test(h.place), JSON.stringify(h));
  T.check('the rings and the metres under the bar: Krog 2/3 · 22 m', /Krog 2\/3/.test(h.kr) && /22 m/.test(h.kr), JSON.stringify(h));
  T.check('the toast (T6: sporocilo { txt, t }) shows', /Lokacija 2/.test(h.toast), JSON.stringify(h));
  T.check('our map is shown, the game\'s map hidden by our class', h.map && !h.gameMap, JSON.stringify(h));

  // 4. the map: the path (its grey) and the player (its red arrow) drawn on the canvas
  const px = await page.evaluate(() => { const c = document.querySelector('#sola-hud .sola-map canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let red = 0, path = 0, any = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 40) continue; any++; const r = d[i], g = d[i + 1], b = d[i + 2];
      if (r > 220 && g > 60 && g < 120 && b > 50 && b < 110) red++; else if (Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && r > 70) path++; }
    return { w: c.width, h: c.height, any, red, path }; });
  T.check('the map draws the path and the player (red pixels)', px.any > 2000 && px.path > 300 && px.red > 15, JSON.stringify(px));

  // 4b. the lit ring's marker over the 3D view: the mint diamond and the white dashes on #sola-mark (under the HUD)
  const mk = await page.evaluate(() => { const c = document.getElementById('sola-mark'); if (!c) return { none: true };
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let mint = 0, white = 0, dark = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const r = d[i], g = d[i + 1], b = d[i + 2];
      if (r < 110 && g > 200 && b > 160) mint++; else if (r > 235 && g > 235 && b > 235) white++; else if (r < 30 && g > 35 && g < 65 && b > 40 && b < 70) dark++; }
    return { w: c.width, h: c.height, mint, white, dark, under: c.parentNode.firstChild === c }; });
  T.check('the marker: the diamond (mint edge, dark fill) and the white dashes and number over the lit ring', mk.mint > 40 && mk.dark > 100 && mk.white > 40 && mk.under, JSON.stringify(mk));

  // 4c. T13: the race panel's title by the race (task 6 the sprint, 7 the 500 m race, 8 the street race), the place never over the count
  const race = async (k) => { await page.evaluate((k) => { window.__mk = k; }, k); await simulate(page, 0.2); await page.waitForTimeout(80);
    return page.evaluate(() => ({ t: (document.querySelector('#sola-hud .sola-rname') || {}).textContent, p: (document.querySelector('#sola-hud .sola-place') || {}).textContent })); };
  const r6 = await race({ naloga: 6, id: 'tekmeci-steza-sprint' }), r7 = await race({ naloga: 7, id: 'tekmeci-steza-dirka500' }), r8 = await race({ naloga: 8, id: 'ulicna' });
  T.check('T13: the race title follows the race: ŠPRINT, DIRKA 500 m, ULIČNA DIRKA', r6.t === 'ŠPRINT' && r7.t === 'DIRKA 500 m' && r8.t === 'ULIČNA DIRKA', JSON.stringify([r6, r7, r8]));
  const rc = await race({ naloga: 8, id: 'ulicna', mesto: 5, vseh: 4 });
  T.check('T13: the place never over the count (mesto 5 of 4 → Mesto 4/4)', /4\s*\/\s*4/.test(rc.p) && !/5\s*\//.test(rc.p), JSON.stringify(rc));
  await page.evaluate(() => { Lang.set('en'); });
  const re = await race({ naloga: 8, id: 'ulicna' });
  await page.evaluate(() => { Lang.set('sl'); });
  T.check('T13: the title in English (STREET RACE, Place 2/4)', re.t === 'STREET RACE' && /Place 2\/4/.test(re.p), JSON.stringify(re));

  // 4d. T13: the school's panels and the game's speed, the touch controls and the pause never overlap (look A) at three sizes
  for (const vp of [{ width: 1280, height: 720 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(vp); await simulate(page, 0.3); await page.waitForTimeout(250);
    const ov = await page.evaluate(() => { const r = (sel) => { const e = document.querySelector(sel); if (!e) return null; const cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden' || e.classList.contains('sola-off')) return null; const b = e.getBoundingClientRect(); return b.width && b.height ? [b.left, b.top, b.right, b.bottom] : null; };
      const B = { task: r('#sola-hud .sola-task'), chips: r('#sola-hud .sola-chips'), map: r('#sola-hud .sola-map'), race: r('#sola-hud .sola-race'), spd: r('#h-spd'), row2: r('#h-row2'), times: r('#h-times'),
        tower: r('#h-tower'), cl: r('#c-left'), cr: r('#c-right'), br: r('#c-brake'), gas: r('#c-gas'), pause: r('#btn-pause') };
      const ks = ['task', 'chips', 'map', 'race'], os = ['spd', 'row2', 'times', 'tower', 'cl', 'cr', 'br', 'gas', 'pause', 'task', 'chips', 'map', 'race'], hit = (a, b) => a && b && a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1, out = [];
      for (const k of ks) for (const o of os) if (k !== o && !(ks.indexOf(o) >= 0 && ks.indexOf(o) <= ks.indexOf(k)) && hit(B[k], B[o])) out.push(k + '×' + o);
      return { out, task: !!B.task, race: !!B.race, map: !!B.map, inside: ks.every(k => !B[k] || (B[k][0] >= 0 && B[k][1] >= 0 && B[k][2] <= innerWidth + 1 && B[k][3] <= innerHeight + 1)) }; });
    T.check('T13: no overlap at ' + vp.width + '×' + vp.height + ' (the task, the chips, the map, the race; the speed, the clock, the controls, the pause)', ov.task && ov.race && ov.map && ov.out.length === 0 && ov.inside, JSON.stringify(ov));
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.evaluate(() => { window.__mk = null; });

  // 5. the end: the results with the 8 tasks, the total and the grade
  await page.evaluate(() => { window.__n = 8; });   // (T6 has all 8 tasks done, then the drive ends)
  await simulate(page, 0.2);
  await page.evaluate(() => { window.__end = true; });
  await simulate(page, 0.5);
  await page.waitForSelector('#sola-izid', { timeout: 10000 });
  const iz = await page.evaluate(() => ({ rows: document.querySelectorAll('#sola-izid .sola-rows li').length, sum: (document.querySelector('#sola-izid .sola-sum') || {}).textContent,
    gr: (document.querySelector('#sola-izid .sola-gr') || {}).textContent, first: (document.querySelector('#sola-izid .sola-rows li') || {}).textContent,
    btns: [...document.querySelectorAll('#sola-izid .sola-btns button')].map(b => b.textContent), phase: window.__game.phase }));
  T.check('the results: 8 tasks, the total 64 / 80, a grade, the buttons Ponovi and Nazaj', iz.rows === 8 && /64\s*\/\s*80/.test(iz.sum) && /^4/.test(iz.gr) &&
    iz.first.includes('Speljevanje') && iz.btns.join() === 'Ponovi,Nazaj' && iz.phase === 'done', JSON.stringify(iz));
  await page.waitForTimeout(3200);   // (the results wait for a button: no automatic return to the title)
  const still = await page.evaluate(() => ({ izid: !!document.getElementById('sola-izid'), screen: window.__game.screen }));
  T.check('the results stay until a button (no automatic return)', still.izid, JSON.stringify(still));

  // 5b. a phone on its side: both buttons on the screen without scrolling, the panel too
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(400);
  const ph = await page.evaluate(() => { const I = document.getElementById('sola-izid');
    return { b: [...I.querySelectorAll('.btn')].map(e => { const r = e.getBoundingClientRect(), h = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && (h === e || e.contains(h)); }), over: I.scrollHeight - I.clientHeight }; });
  T.check('the results at 844×390: Ponovi and Nazaj on the screen without scrolling', ph.b.length === 2 && ph.b.every(Boolean) && ph.over <= 0, JSON.stringify(ph));

  // 5c. a phone held upright, with the widest numbers (706,5 / 900, 100 / 100): the panel and all in it inside the screen's width, the buttons too
  await page.evaluate(() => { const I = document.getElementById('sola-izid'); I.querySelector('.sola-sum').textContent = '706,5 / 900';
    I.querySelector('.sola-grid b').textContent = '12:34,5 s'; for (const e of I.querySelectorAll('.sola-rows em')) e.textContent = '100 / 100'; });
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 640 }, { width: 320, height: 568 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(vp); await page.waitForTimeout(300);
    const w = await page.evaluate(() => { const I = document.getElementById('sola-izid'), P = I.querySelector('.sola-iz').getBoundingClientRect();
      const out = [...I.querySelectorAll('.sola-iz *')].filter(e => { const r = e.getBoundingClientRect(); return r.left < P.left - .5 || r.right > P.right + .5; }).map(e => e.className || e.tagName);
      return { left: Math.round(P.left), right: Math.round(P.right), vw: innerWidth, over: I.scrollWidth - I.clientWidth, n: I.querySelectorAll('.sola-grid > div').length, out,
        btn: [...I.querySelectorAll('.btn')].every(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }),
        cut: [...I.querySelectorAll('.sola-grid > div')].some(e => e.scrollWidth > e.clientWidth) }; });
    T.check('the results at ' + vp.width + '×' + vp.height + ' with 706,5 / 900: nothing past the screen\'s or the panel\'s edge, the buttons on the screen', w.n === 4 && w.btn && w.left >= 0 && w.right <= w.vw && w.over <= 0 && !w.out.length && !w.cut, JSON.stringify(w));
  }
  await page.setViewportSize({ width: 1280, height: 720 });

  // 6. Ponovi: the drive again, the results gone, the HUD back
  await page.click('#sola-izid [data-act="sola-go"]');
  await page.waitForFunction(() => !document.getElementById('sola-izid') && window.__game.race && window.__game.race.track.def.id === 'sola' && ['intro', 'lights', 'racing'].includes(window.__game.phase), null, { timeout: 120000 });
  await page.evaluate(() => { window.__end = false; });
  await simulate(page, 1);
  const p = await school();
  T.check('Ponovi starts the drive again: the HUD back, no results', p.hud && p.body && !p.izid, JSON.stringify(p));

  // 7. a drive long enough for its recording (40 samples and more: Orodje za napake asks about an unfinished one): left before its end the
  // question comes, over the results' panel too (its Ne can be tapped); past the end Nazaj goes back at once, with no question
  await page.waitForFunction(() => window.__game.phase === 'racing', null, { timeout: 60000 }).catch(() => {});
  await simulate(page, 8);
  // (the pause's own button tapped: the question comes from the tap, __game.onAction goes past it)
  const q = await page.evaluate(async () => { document.querySelector('#pause [data-act="to-title"], [data-act="to-title"]').click(); await new Promise(r => setTimeout(r, 200));
    const no = document.querySelector('#nk-vpr [data-v="ne"]'); if (!no) return { vpr: false };
    const iz = document.createElement('div'); iz.id = 'sola-izid'; document.body.appendChild(iz);   // (the results' own layer, css/sola.css)
    const b = no.getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); iz.remove();
    return { vpr: true, top: e === no, hit: e && (e.id || e.tagName) }; });
  T.check('an unfinished drive asks before it is left, the question over the results\' layer', q.vpr && q.top, JSON.stringify(q));
  await page.click('#nk-vpr [data-v="ne"]');
  await page.waitForFunction(() => window.__game.screen === 'title', null, { timeout: 60000 });
  await act('sola-go');
  await page.waitForFunction(() => window.__game.race && window.__game.race.track.def.id === 'sola' && window.__game.phase === 'racing', null, { timeout: 120000 }).catch(() => {});
  await simulate(page, 8);
  await page.evaluate(() => { window.__end = true; });
  await simulate(page, 0.5);
  await page.waitForSelector('#sola-izid', { timeout: 10000 });
  await page.click('#sola-izid [data-act="to-school"]');
  const nq = await page.evaluate(() => ({ vpr: !!document.getElementById('nk-vpr'), screen: window.__game.screen }));
  T.check('Nazaj after the whole drive goes back at once, no question', !nq.vpr && nq.screen === 'school', JSON.stringify(nq));
  await page.waitForFunction(() => window.__game.screen === 'school' && !document.getElementById('sola-izid'), null, { timeout: 60000 });
  const b = await school();
  T.check('Nazaj: the Šola vožnje screen, the HUD and the results gone', !b.hud && !b.body && !b.izid, JSON.stringify(b));

  // 8. Izhod during the drive (to-title) removes the HUD
  await page.evaluate(() => { window.__end = false; });
  await act('sola-go');
  await page.waitForFunction(() => !!document.getElementById('sola-hud'), null, { timeout: 120000 });
  await act('to-title');
  await page.waitForFunction(() => window.__game.screen === 'title', null, { timeout: 60000 });
  const t = await school(), tm = await page.evaluate(() => !!document.getElementById('sola-mark'));
  T.check('Izhod (to-title) during the drive removes the HUD and the marker', !t.hud && !t.body && !t.izid && !tm, JSON.stringify(t));

  T.check('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
