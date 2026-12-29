// The fleet in the menus and in a race (every vehicle in its category, Core.CATS):
// - the car screen at 844×390 and at 390×844: the categories (chips) and the strip of the chosen category's cars over the showroom, in
//   their places (nothing off the screen, clear of the panel and the arrows), the panel as it was (and the category under the name);
//   the chosen chips in view; no chip is an arrow (LB / RB, data-act ...car-next / car-prev); switching by touch (a category: its car, the
//   one last looked at there) and by gamepad (X / Y the categories, LB / RB the cars; Start still on "Naprej"); the car itself the
//   garage's button (over its place, its hint under it; what the tap does: garage.test.mjs, menu.test.mjs)
// - one display order everywhere (CATS, then the career price, then the id): the arrows (every car in turn), the strip, the career's
//   garage (by category), the championship's and the online picker
// - the saved car: carId and carV 3; an index from a newer build or an unknown id: the rally car; a new car saved as an index older builds
//   know (car <= 10); a car an older build picked since (it keeps carId as it was): that car; the retired model at index 5 (by its id,
//   by its index alone, picked by an older build): the LEV S, its upgrades, its record on a board and its lap ghost the LEV S's too
// - the retired model never listed: not in the display order, the strip, the garage (the LEV S there once)
// - the career: the upgrade prices by the car's class; the title demo: one category's field
// - a championship started with the TITAN: its rivals TITANs in the race, in the standings, in the qualifying and the race of the next
//   round after "Izberi avto" took the player to the LEV S and back; one started in the FORMULA ORKAN (a one-make class): formulas
//   still when the player drives the LEV S
// - a destroyed car (the KAZE RS with »Odpadlo kolo: Dirka teče naprej«, so no wheel rule): VOZILO UNIČENO with Odstopi (two taps), not seen through
//   the pause (its buttons there are the pause's); the results with Odstop (no record), Ogled vozila (close, from over the road, upright
//   too); in the
//   statistics a race (Dirke), never a finish (no win, podium, track raced to the line, achievement of the finish), the km as driven
// - the commentator's destruction lines: the player's lost part (its own name), the wreck, fire; a rival's wheel, fire and retirement
//   nearby; the counts afresh after a repair; the player's wheel last (no "three wheels": the wheel rule ends the game, 9. 11. 2026)
//   node tests/browser/cars-ui.test.mjs
import { serve, launch, openGame, startTrack, checker, PROGA, progaRec } from './lib.mjs';

const T = checker('the fleet in the menus (categories, order, saves, championship, retiring, commentator)');
const srv = await serve();
const browser = await launch();
// waiting for the state in place of fixed pauses (they missed on a slow runner): window.__settled(screen, w, h) resolves once the game is on that
// screen (null: any), the viewport w×h (if given) and the shown screen's layout the same over three frames (in a race, screen 'none', three
// frames at the size); after 15 s it resolves false and the checks after it say what was wrong. Installed before the game's scripts (opts.init)
const settleInit = () => {
  window.__settled = (scr, w, h) => new Promise((res) => {
    const t0 = performance.now(); let sig = null, n = 0;
    const step = () => {
      const g = window.__game, s = document.querySelector('.screen.show'), at = (!w || innerWidth === w) && (!h || innerHeight === h);
      const on = !!g && (!scr || g.screen === scr) && at, size = innerWidth + 'x' + innerHeight;
      const now = !on ? null : g.screen === 'none' || !s ? size : size + '|' + [...s.querySelectorAll('*')].slice(0, 800).map(e => { const b = e.getBoundingClientRect(); return Math.round(b.left) + ',' + Math.round(b.top) + ',' + Math.round(b.width) + ',' + Math.round(b.height); }).join(';');
      if (now !== null && now === sig) n++; else { sig = now; n = 0; }
      if (n >= 3) return res(true);
      if (performance.now() - t0 > 15000) return res(false);
      requestAnimationFrame(step); };
    requestAnimationFrame(step); });
};
const SETTLE = { content: '(' + settleInit + ')();' };
const settle = (page, scr = null, w = 0, h = 0) => page.evaluate(([scr, w, h]) => window.__settled(scr, w, h), [scr, w, h]);
const resize = async (page, width, height) => { await page.setViewportSize({ width, height }); await settle(page, null, width, height); };
// a gamepad stood in for by a script (as in pad.test.mjs): a press lasts one frame of the game
const padInit = () => {
  window.__pad = { id: 'Test pad (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [window.__pad, null, null, null] });
  const KEY = { 0: 'a', 1: 'b', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 9: 'start', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
  window.__press = (i) => new Promise((res) => { const b = window.__pad.buttons[i], k = KEY[i]; b.pressed = true; b.value = 1; let n = 0;
    const check = () => { n++; if (typeof Input !== 'undefined' && Input.pad.prev[k]) { b.pressed = false; b.value = 0; requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => res(true), 30))); }
      else if (n > 600) { b.pressed = false; b.value = 0; res(false); } else requestAnimationFrame(check); };
    requestAnimationFrame(check); });
};
// the display order as the rule gives it (from Core alone)
// (the traffic's cars, def.traffic, a band of their own at the end: Promet; their class stays theirs)
const expectOrder = () => { const C = Core.CATS.map(c => c.id).concat('promet'), p = (m) => Core.CAREER.car[m.id] || 0, k = (m) => m.def && m.def.traffic ? 'promet' : m.cat;
  return Core.MODELS.filter(m => !m.retired).sort((a, b) => C.indexOf(k(a)) - C.indexOf(k(b)) || p(a) - p(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).map(m => m.id); };
// the car screen's layout: the rows, the chips, the panel, the arrows (rectangles in CSS pixels)
const layout = () => {
  const r = (el) => { const b = el.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom), w: Math.round(b.width), h: Math.round(b.height) }; };
  const cats = document.getElementById('car-cats'), strip = document.getElementById('car-strip'), panel = document.querySelector('#s-car .car-panel');
  const arrows = [...document.querySelectorAll('#s-car .arrow')].map(r), csel = cats.querySelector('.sel'), ssel = strip.querySelector('.sel');
  const inRow = (row, el) => { if (!el) return false; const a = row.getBoundingClientRect(), b = el.getBoundingClientRect(); return b.left >= a.left - 1 && b.right <= a.right + 1; };
  const ids = ['car-name', 'car-drive', 'car-cat', 'car-price', 'car-desc', 'car-credit', 'car-stats', 'btn-upg', 'car-colors', 'ctrl-help', 'car-back', 'car-next'];
  return { vw: innerWidth, vh: innerHeight, cats: r(cats), strip: r(strip), panel: r(panel), arrows, nCats: cats.children.length, nStrip: strip.children.length,
    catSel: csel && csel.dataset.cat, carSel: ssel && +ssel.dataset.car, catIn: inRow(cats, csel), carIn: inRow(strip, ssel), back: r(document.getElementById('car-back')), next: r(document.getElementById('car-next')),
    panelIds: ids.every(id => panel.contains(document.getElementById(id))) && !!panel.querySelector('[data-set="control"]'), overflow: document.documentElement.scrollWidth > innerWidth || document.getElementById('app').scrollLeft !== 0,
    acts: [...document.querySelectorAll('#s-car [data-act]')].map(e => e.dataset.act), chipActs: [...document.querySelectorAll('#car-cats button, #car-strip button')].filter(e => e.dataset.act).length,
    stripIds: [...strip.children].map(e => Core.MODELS[+e.dataset.car].id), cat: document.getElementById('car-cat').textContent, name: document.getElementById('car-name').textContent,
    // (the car's tap: its button over the car, its hint; the middle of the car's place on the screen over a whole turn)
    gar: r(document.getElementById('car-garage')), garOn: document.getElementById('car-garage').classList.contains('on'), hint: r(document.querySelector('#car-garage .car-gar-hint')), hintTxt: document.querySelector('#car-garage .car-gar-hint').textContent.trim(),
    mid: (() => { const q = Render.showRect(); return [Math.round((q.x0 + q.x1) / 2), Math.round((q.y0 + q.y1) / 2)]; })() };
};
const overlap = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
// (the car's tap (the garage): on, over the middle of the car's place, between the rows and the panel (on its side: left of it, between
// the categories and the strip; upright: under the strip, over the panel), its hint in it, "Tapni avto za garažo")
const garOk = (L) => { const g = L.gar, land = L.vw > L.vh, inside = (a, b) => a.l >= b.l - 1 && a.r <= b.r + 1 && a.t >= b.t - 1 && a.b <= b.b + 1;
  return L.garOn && g.l <= L.mid[0] && g.r >= L.mid[0] && g.t <= L.mid[1] && g.b >= L.mid[1] && !overlap(g, L.panel) && (land ? g.t >= L.cats.b && g.b <= L.strip.t : g.t >= L.strip.b) &&
    inside(L.hint, g) && L.hint.w > 60 && L.hintTxt === 'Tapni avto za garažo'; };
try {
  // 1. the car screen at 844×390 (a phone on its side): the rows over the showroom, left of the panel
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', carV: 3, carId: 'kaze' }, { width: 844, height: 390 }, { init: { content: '(' + padInit + ')();(' + settleInit + ')();' } });
    const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
    await act('to-car'); await settle(page, 'car');
    const L = await page.evaluate(layout);
    T.check('844×390: the categories across the top (12 px from the left, 8 px down, 34 px tall), the strip along the bottom (8 px up, 44 px tall), both ending 12 px before the panel',
      Math.abs(L.cats.l - 12) <= 1 && Math.abs(L.cats.t - 8) <= 1 && L.cats.h === 34 && Math.abs(L.strip.b - (L.vh - 8)) <= 1 && L.strip.h === 44 && Math.abs(L.cats.r - (L.panel.l - 12)) <= 1 && Math.abs(L.strip.r - (L.panel.l - 12)) <= 1,
      JSON.stringify({ cats: L.cats, strip: L.strip, panel: L.panel }));
    T.check('844×390: nothing off the screen, the rows clear of the panel and the arrows; the panel as it was (its parts all in it, Nazaj / Naprej on the screen), the category under the name',
      !L.overflow && !overlap(L.cats, L.panel) && !overlap(L.strip, L.panel) && L.arrows.every(a => !overlap(a, L.cats) && !overlap(a, L.strip)) && L.panelIds && L.next.b <= L.vh && L.next.r <= L.vw && L.back.l >= L.panel.l && /^Športni · 2\/8$/.test(L.cat),
      JSON.stringify({ overflow: L.overflow, arrows: L.arrows, next: L.next, cat: L.cat }));
    T.check('844×390: the car is the garage\'s button (over its place, left of the panel, between the categories and the strip), its hint under it "Tapni avto za garažo"', garOk(L), JSON.stringify({ gar: L.gar, mid: L.mid, hint: L.hint, txt: L.hintTxt, on: L.garOn }));
    T.check('844×390: 11 category chips (Promet the last), the car\'s chosen and in view; its category\'s cars in the strip (cheapest first), the chosen one in view; no chip with an arrow\'s data-act',
      L.nCats === 11 && L.catSel === 'sportni' && L.catIn && L.stripIds.join() === 'lisica,kaze,sokol,ris,merjasec,panter,sakal,jelen' && L.carIn && L.chipActs === 0 && L.acts.filter(a => /car-(next|prev)$/.test(a)).sort().join() === 'car-next,car-prev',
      JSON.stringify({ nCats: L.nCats, catSel: L.catSel, catIn: L.catIn, strip: L.stripIds, carIn: L.carIn, acts: L.acts }));

    // 2. switching by touch: a category (its first car, later the one last looked at there), a car of the strip
    const tap = (sel) => page.evaluate((sel) => { document.querySelector(sel).click(); }, sel);
    const now = () => page.evaluate(() => ({ id: Core.MODELS[window.__game.S.car].id, name: document.getElementById('car-name').textContent, strip: [...document.querySelectorAll('#car-strip .car-chip')].map(e => Core.MODELS[+e.dataset.car].id).join(), sel: (document.querySelector('#car-cats .sel') || {}).dataset.cat, carSel: (document.querySelector('#car-strip .sel') || { dataset: {} }).dataset.car, cat: document.getElementById('car-cat').textContent }));
    await tap('#car-cats [data-cat="tovornjaki"]'); await settle(page, 'car'); const t1 = await now();
    await tap('#car-strip [data-car="' + await page.evaluate(() => Core.MODELS.findIndex(m => m.id === 'kamen')) + '"]'); await settle(page, 'car'); const t2 = await now();
    await tap('#car-cats [data-cat="mali"]'); await settle(page, 'car'); const t3 = await now();
    await tap('#car-cats [data-cat="tovornjaki"]'); await settle(page, 'car'); const t4 = await now();
    T.check('touch: Tovornjaki gives the TITAN (the strip: TITAN, KAMEN, TITAN CISTERNA, ZRCALNI VLAK: by the career price), a tap on KAMEN PUŠČAVA picks it, Mali avti its first (the KOLIBRI, the cheapest), Tovornjaki again the KAMEN (the one last looked at)',
      t1.id === 'titan' && t1.strip === 'titan,kamen,cisterna,zrcalni' && t1.sel === 'tovornjaki' && /^Tovornjaki · 1\/4$/.test(t1.cat) && t2.id === 'kamen' && t2.name === 'KAMEN PUŠČAVA' && t3.id === 'kolibri' && t3.sel === 'mali' && t4.id === 'kamen',
      JSON.stringify({ t1, t2, t3, t4 }));

    // 3. the gamepad: Start on "Naprej" (as ever), X / Y the categories, LB / RB the cars in the display order
    const press = (i) => page.evaluate((i) => window.__press(i), i);
    await act('to-title'); await settle(page, 'title');
    await press(9); await settle(page, 'car');   // (Start on the title: the car screen)
    const f0 = await page.evaluate(() => { const f = document.querySelector('.pad-focus'); return { screen: window.__game.screen, focus: f && f.dataset.act }; });
    await press(3); const y1 = await now(); await press(3); const y2 = await now(); await press(2); const x1 = await now();
    await press(5); const rb = await now(); await press(4); const lb = await now();
    await press(12); const up = await page.evaluate(() => { const f = document.querySelector('.pad-focus'); return f ? f.dataset.act || f.dataset.v || f.dataset.col || f.textContent.trim() : ''; });
    T.check('gamepad: Start shows the car screen with the highlight on "Naprej"; Y the next category (Tovornjaki → Električni → Posebni), X the one before; RB the next car, LB back; up leaves "Naprej"',
      f0.screen === 'car' && f0.focus === 'to-track' && y1.sel === 'elektricni' && y1.id === 'jezek' && y2.sel === 'posebni' && x1.sel === 'elektricni' && rb.id === 'mrozdirka' && lb.id === 'jezek' && up && up !== 'to-track',
      JSON.stringify({ f0, y1: y1.id, y2: y2.id, x1: x1.id, rb: rb.id, lb: lb.id, up }));

    // 4. one order everywhere: the rule's, every car in turn on the arrows (forwards and back), the strip a slice of it
    const ord = await page.evaluate(async (src) => {
      const g = window.__game, want = (0, eval)('(' + src + ')')(), seen = [], back = [];
      g.onAction('to-car'); await window.__settled('car');
      g.S.car = Core.MODELS.findIndex(m => m.id === want[0]); g.onAction('car-prev'); g.onAction('car-next');
      for (let k = 0; k < want.length; k++) { seen.push(Core.MODELS[g.S.car].id); g.onAction('car-next'); }
      const wrap = Core.MODELS[g.S.car].id;
      for (let k = 0; k < want.length; k++) { g.onAction('car-prev'); back.push(Core.MODELS[g.S.car].id); }
      return { want, game: g.carOrder, seen, wrap, back, n: Core.MODELS.filter(m => !m.retired).length, retired: Core.MODELS.filter(m => m.retired).map(m => m.id) };
    }, expectOrder.toString());
    T.check('the display order: by category (Core.CATS, then Promet), the cheapest first, then by id; the arrows visit every car in it and come round again, the other way back',
      ord.want.length === ord.n && ord.n >= 42 && ord.game.join() === ord.want.join() && ord.seen.join() === ord.want.join() && ord.wrap === ord.want[0] && ord.back.join() === ord.want.slice().reverse().join(),
      JSON.stringify({ n: ord.want.length, game: ord.game.slice(0, 8), seen: ord.seen.slice(0, 8), wrap: ord.wrap }));
    T.check('the retired models (index 5, the VORTEX, PICO and STREGA) never listed: not in the display order, never reached by the arrows either way',
      ord.retired.join() === 'vortex,pico,strega,p206' && ord.retired.every(id => !ord.game.includes(id) && !ord.seen.includes(id) && !ord.back.includes(id)) && ord.game.includes('levs'), JSON.stringify(ord.retired));

    // 5. the online picker in the same order (a room made without the network: Net stood in for, one friend in it): the arrows, every
    //    vehicle in turn round the whole order, X / Y on the pad the category before / after; the friend told each time (the host sends
    //    the room's list round, with its car in it)
    await page.evaluate(() => {
      const K = window.__netKeep = { available: Net.available, host: Net.host, send: Net.send, sendTo: Net.sendTo, close: Net.close, ids: Object.getOwnPropertyDescriptor(Net, 'ids') };
      window.__sent = []; Net.available = () => true; Net.host = () => { }; Net.send = (m) => window.__sent.push(JSON.parse(JSON.stringify(m))); Net.sendTo = (id, m) => window.__sent.push(JSON.parse(JSON.stringify(m))); Net.close = () => { };   // (as sent: a copy)
      Object.defineProperty(Net, 'ids', { configurable: true, get: () => ['g1'] });
      const g = window.__game; g.onAction('to-online'); g.onAction('net-host'); if (!K.ids) throw new Error('Net.ids');
    });
    const told = () => page.evaluate(() => window.__sent.filter(m => m.t === 'roster' || m.t === 'me').map(m => m.t === 'me' ? m.car : (m.list.find(p => p.id === 'h') || {}).car));
    const net = await page.evaluate(() => {
      const g = window.__game; g.S.car = Core.MODELS.findIndex(m => m.id === 'levs'); window.__sent.length = 0; const ids = [];
      for (let k = 0; k < 6; k++) { g.onAction('net-car-next'); ids.push(Core.MODELS[g.S.car].id); }
      g.onAction('net-car-prev'); const prev = Core.MODELS[g.S.car].id, shown = document.getElementById('on-mycar').textContent;
      const all = []; for (let k = 0; k < g.carOrder.length; k++) { g.onAction('net-car-next'); all.push(Core.MODELS[g.S.car].id); }   // (round the whole order once)
      return { ids, prev, shown, n: g.carOrder.length, every: all.slice().sort().join() === g.carOrder.slice().sort().join(), round: Core.MODELS[g.S.car].id === prev };
    });
    const netSent = await told();
    await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'levs'); window.__sent.length = 0; });
    const onCat = () => page.evaluate(() => ({ id: Core.MODELS[window.__game.S.car].id, cat: Core.MODELS[window.__game.S.car].cat, shown: document.getElementById('on-mycar').textContent, name: Core.MODELS[window.__game.S.car].name }));
    await press(3); const ny = await onCat(); await press(2); const nx = await onCat(); const padSent = await told();
    await page.evaluate(() => { const g = window.__game, K = window.__netKeep; g.onAction('net-leave'); Object.assign(Net, { available: K.available, host: K.host, send: K.send, sendTo: K.sendTo, close: K.close }); Object.defineProperty(Net, 'ids', K.ids); });
    const netWant = await page.evaluate((src) => { const want = (0, eval)('(' + src + ')')(), i = want.indexOf('levs'); return [1, 2, 3, 4, 5, 6].map(k => want[(i + k) % want.length]); }, expectOrder.toString());
    const netPrev = await page.evaluate((id) => Core.MODELS.find(m => m.id === id).name, netWant[4]);
    T.check('the online picker: the same order (from the LEV S: the next six of the display order, then one back), every vehicle in turn round the whole order, the friend told each time',
      net.ids.join() === netWant.join() && net.prev === netWant[4] && net.shown === netPrev && net.every && net.round && net.n >= 42 && netSent.slice(0, 7).join() === net.ids.concat([netWant[4]]).join() && netSent.length === 7 + net.n,
      JSON.stringify({ net, netWant, sent: netSent.slice(0, 8) }));
    T.check('the online picker on the pad: Y the next category\'s car (Mali avti → Športni), X back (Mali avti); the friend told',
      ny.cat === 'sportni' && ny.shown === ny.name && nx.cat === 'mali' && nx.shown === nx.name && padSent.join() === [ny.id, nx.id].join(), JSON.stringify({ ny, nx, padSent }));
    // 5b. the championship's picker in the same order too (the arrows; Y on a pad: the next category's car)
    const chp = await page.evaluate(async () => { const g = window.__game, id = () => Core.MODELS[g.S.car].id, ids = [];
      g.onAction('to-champ'); await window.__settled('champ'); g.S.car = Core.MODELS.findIndex(m => m.id === 'osa');
      for (let k = 0; k < 3; k++) { g.onAction('champ-car-next'); ids.push(id()); } g.onAction('champ-car-prev'); ids.push(id());
      return { ids, shown: document.getElementById('ch-mycar').textContent }; });
    await press(3); const chY = await page.evaluate(() => ({ id: Core.MODELS[window.__game.S.car].id, shown: document.getElementById('ch-mycar').textContent }));
    T.check('the championship\'s picker: the same order (from the OSA R, the dearest small car: LISICA → KAZE RS → SOKOL, back to KAZE RS); Y on the pad: the next category\'s car (MODRAS V10, the cheapest supercar: the STREGA MR retired)',
      chp.ids.join() === 'lisica,kaze,sokol,kaze' && chp.shown === 'KAZE RS' && chY.id === 'modras' && chY.shown === 'MODRAS V10', JSON.stringify({ chp, chY }));
    T.check('no page errors (844×390)', !errors.length, errors.slice(0, 5).join(' | '));
    await ctx.close();
  }

  // 6. the car screen at 390×844 (upright): the categories at y 8-42, the strip at 48-92, full width, above the car and the panel
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', carV: 3, carId: 'tiger' }, { width: 390, height: 844 }, { init: SETTLE });
    await page.evaluate(() => window.__game.onAction('to-car')); await settle(page, 'car');
    const L = await page.evaluate(layout);
    T.check('390×844: the categories at y 8-42 and the strip at 48-92, the full width (10 px from each side)',
      L.cats.t === 8 && L.cats.b === 42 && L.strip.t === 48 && L.strip.b === 92 && L.cats.l === 10 && L.cats.r === L.vw - 10 && L.strip.l === 10 && L.strip.r === L.vw - 10, JSON.stringify({ cats: L.cats, strip: L.strip }));
    T.check('390×844: nothing off the screen, the rows clear of the panel and the arrows, the panel as it was, the chosen chips in view (Dirkalni, TIGER GT)',
      !L.overflow && !overlap(L.cats, L.panel) && !overlap(L.strip, L.panel) && L.arrows.every(a => a.t >= L.strip.b && !overlap(a, L.cats)) && L.panelIds && L.next.b <= L.vh && L.catSel === 'dirkalni' && L.catIn && L.carIn &&
      L.stripIds.join() === 'mravlja,kozorog,strelica,srsen,tornado,hudournik,bizon,orel,tiger,lm,formula' && /^Dirkalni · 9\/11$/.test(L.cat),
      JSON.stringify({ panel: L.panel, arrows: L.arrows, catSel: L.catSel, catIn: L.catIn, carIn: L.carIn, strip: L.stripIds, cat: L.cat }));
    T.check('390×844: the car is the garage\'s button (over its place, under the strip, over the panel), its hint under it', garOk(L), JSON.stringify({ gar: L.gar, mid: L.mid, hint: L.hint, panel: L.panel, on: L.garOn }));
    // a short phone (360×640): the same rows, the arrows still below the strip, Naprej on the screen
    await resize(page, 360, 640);
    const S6 = await page.evaluate(layout);
    T.check('360×640: the rows across the top, the arrows below the strip, the rows clear of the panel, nothing off the screen',
      S6.cats.t === 8 && S6.strip.b === 92 && S6.cats.r === S6.vw - 10 && S6.arrows.every(a => a.t >= S6.strip.b) && !overlap(S6.strip, S6.panel) && !S6.overflow && S6.next.b <= S6.vh && S6.catIn && S6.carIn,
      JSON.stringify({ cats: S6.cats, strip: S6.strip, arrows: S6.arrows, panel: S6.panel, next: S6.next }));
    T.check('360×640: the car\'s tap there too, clear of the panel', garOk(S6), JSON.stringify({ gar: S6.gar, mid: S6.mid, hint: S6.hint, panel: S6.panel, on: S6.garOn }));
    await resize(page, 390, 844);
    // the career: ✓ for the cars in the garage, the price for the others; the garage by category in the display order; upgrade prices the garage's, the same for every class
    const car = await page.evaluate(async () => {
      const g = window.__game;
      g.onAction('to-career'); g.onAction('career-toggle'); await window.__settled('career');
      const kids = [...document.getElementById('career-garage').children].map(e => e.tagName === 'H4' ? '#' + e.textContent : e.dataset.g + ':' + e.querySelector('b').textContent);
      g.onAction('to-title'); g.onAction('to-car'); await window.__settled('car'); document.querySelector('#car-cats [data-cat="dirkalni"]').click(); await window.__settled('car');   // (the career gave the LEV S: back to the TIGER GT)
      const chips = [...document.querySelectorAll('#car-strip .car-chip')].map(e => e.textContent);
      const price = (id) => { g.S.car = Core.MODELS.findIndex(m => m.id === id); g.career.cars.push(id); g.career.upg[id] = { motor: 0, gume: 0, zavore: 0, aero: 0 }; g.onAction('to-upg');
        const t = [...document.querySelectorAll('[data-upg="motor"] button')].map(b => b.textContent); g.onAction('upg-done'); return t; };
      return { kids, chips, levs: price('levs'), titan: price('titan'), mravlja: price('mravlja'), skorpijon: price('skorpijon') };
    });
    const wantKids = await page.evaluate((src) => { const want = (0, eval)('(' + src + ')')(), out = [];
      const k = (m) => m.def && m.def.traffic ? 'promet' : m.cat;
      for (const c of Core.CATS.concat([{ id: 'promet', name: 'Promet' }])) { const L = want.filter(id => k(Core.MODELS.find(m => m.id === id)) === c.id); if (!L.length) continue; out.push('#' + c.name); for (const id of L) out.push(c.id + ':' + Core.MODELS.find(m => m.id === id).name); }
      return out; }, expectOrder.toString());
    const heads = car.kids.filter(k => k[0] === '#'), Core_n = await page.evaluate(() => Core.MODELS.filter(m => !m.retired).length);
    T.check('the career\'s garage: every car under its category\'s heading (Mali avti … Posebni, Promet), in the display order; the retired model not in it (the LEV S once)',
      car.kids.join('|') === wantKids.join('|') && car.kids.length === Core_n + 11 && heads.length === 11 && heads[0] === '#Mali avti' && heads[9] === '#Posebni' && heads[10] === '#Promet' && car.kids.filter(k => k === 'mali:LEV S').length === 1,
      JSON.stringify(car.kids.slice(0, 8)));
    T.check('the career\'s strip: a price on the cars to buy (TIGER GT 550.000 🪙), a tick on the one in the garage',
      car.chips.some(t => /^TIGER GTFR550\.000/.test(t)) && car.chips.every(t => /🪙|✓/.test(t)), JSON.stringify(car.chips));
    T.check('the career\'s upgrade prices the garage\'s (B488), dearer on a dear car (B665): the engine\'s first and third level 580 and 3.070 coins on the LEV S and the MRAVLJA, 1.220 and 6.350 on the TITAN, 1.740 and 9.210 on the ŠKORPIJON H',
      [[car.levs, '580', '3.070'], [car.mravlja, '580', '3.070'], [car.titan, '1.220', '6.350'], [car.skorpijon, '1.740', '9.210']].every(([c, a, b]) => c[1].startsWith('Stopnja 1' + a + '\u00a0') && c[3].startsWith('Dirkalni' + b + '\u00a0')),
      JSON.stringify({ levs: car.levs, titan: car.titan, mravlja: car.mravlja, skorpijon: car.skorpijon }));
    T.check('no page errors (390×844)', !errors.length, errors.slice(0, 5).join(' | '));
    await ctx.close();
  }

  // 7. the saved car: carId and carV 3 (the rally car for what this build does not know); a new car saved as an index older builds know
  // (no service worker: the page is loaded again a dozen times in a row, while a first visit's worker would still be saving the whole game;
  // app.test.mjs is the one about it)
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', null, { width: 480, height: 270 }, { context: { serviceWorkers: 'block' }, init: SETTLE });
    const load = async (raw) => { await page.evaluate((raw) => localStorage.setItem('tdgp-settings', raw), raw); await page.reload(); await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
      return page.evaluate(() => ({ car: Core.MODELS[window.__game.S.car].id, stored: JSON.parse(localStorage.getItem('tdgp-settings') || 'null') })); };
    const m1 = await load(JSON.stringify({ carV: 2, car: 35, sound: 0, comm: 0 }));
    const m2 = await load(JSON.stringify({ carV: 3, carId: 'xx', car: 12, sound: 0, comm: 0 }));
    const m3 = await load(JSON.stringify({ carV: 3, carId: 'titan', car: 4, sound: 0, comm: 0 }));
    const m4 = await load(JSON.stringify({ carV: 2, car: 7, sound: 0, comm: 0 }));
    T.check('loading: {carV 2, car 35} (a newer build\'s index) → the rally car; {carV 3, carId "xx", car 12} → the rally car; carId "titan" → the TITAN; {carV 2, car 7} → index 7 kept (TAIFUN LM), saved as carV 3 with its id',
      m1.car === 'rally' && m2.car === 'rally' && m3.car === 'titan' && m4.car === 'lm' && m4.stored.carV === 3 && m4.stored.carId === 'lm' && m4.stored.car === 7, JSON.stringify({ m1: m1.car, m2: m2.car, m3: m3.car, m4 }));
    // an older build on the same address (it keeps carId as it found it and saves its own index): the car picked there wins
    const m6 = await load(JSON.stringify({ carV: 3, carId: 'titan', car: 0, sound: 0, comm: 0 }));
    const m7 = await load(JSON.stringify({ carV: 3, carId: 'kaze', car: 4, sound: 0, comm: 0 }));
    const m8 = await load(JSON.stringify({ carV: 3, carId: 'kaze', car: 0, sound: 0, comm: 0 }));
    T.check('loading after an older build changed the car: {carId "titan", car 0} (the TITAN saved as the rally car\'s 4, then KAZE RS picked there) → KAZE RS; {carId "kaze", car 4} → the rally car; {carId "kaze", car 0} → KAZE RS',
      m6.car === 'kaze' && m7.car === 'rally' && m8.car === 'kaze', JSON.stringify({ m6: m6.car, m7: m7.car, m8: m8.car }));
    // the retired model at index 5 (an older build's car): by its id, by its index alone (carV 3, carV 2), picked by an older build since
    // (carId "kaze", car 5): the LEV S, saved as "levs"; its free upgrades the LEV S's (the better level of each part with the LEV S's own)
    const r1 = await load(JSON.stringify({ carV: 3, carId: 'p206', car: 5, sound: 0, comm: 0 }));
    const r2 = await load(JSON.stringify({ carV: 3, car: 5, sound: 0, comm: 0 }));
    const r3 = await load(JSON.stringify({ carV: 2, car: 5, sound: 0, comm: 0 }));
    const r4 = await load(JSON.stringify({ carV: 3, carId: 'kaze', car: 5, sound: 0, comm: 0, upg: { p206: { motor: 2, gume: 1, zavore: 0, aero: 3 }, levs: { motor: 1, gume: 2, zavore: 0, aero: 0 } } }));
    const up = r4.stored.upg || {};
    T.check('loading the retired model: {carId "p206", car 5}, {carV 3, car 5}, {carV 2, car 5}, {carId "kaze", car 5} → the LEV S, saved as "levs" (car: the rally car\'s index for older builds); its upgrades the LEV S\'s (Motor 2, Gume 2, Aero 3), the old id gone',
      [r1, r2, r3, r4].every(r => r.car === 'levs' && r.stored.carId === 'levs' && r.stored.carV === 3 && r.stored.car <= 10) && !!up.levs && up.levs.motor === 2 && up.levs.gume === 2 && up.levs.zavore === 0 && up.levs.aero === 3 && !('p206' in up),
      JSON.stringify({ r1: r1.car, r2: r2.car, r3: r3.car, r4: r4.car, stored: r1.stored.carId, up }));
    const sv = await page.evaluate(async () => { const g = window.__game; g.onAction('to-car'); await window.__settled('car'); document.querySelector('#car-cats [data-cat="posebni"]').click(); await window.__settled('car');
      document.querySelector('#car-strip [data-car="' + Core.MODELS.findIndex(m => m.id === 'predsednik') + '"]').click(); await window.__settled('car');
      return { car: Core.MODELS[g.S.car].id, stored: JSON.parse(localStorage.getItem('tdgp-settings')), rally: Core.MODELS.findIndex(m => m.id === 'rally') }; });
    await page.reload(); await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
    const m5 = await page.evaluate(() => Core.MODELS[window.__game.S.car].id);
    T.check('saving a new car (PREDSEDNIK, index 40): carId "predsednik", car ≤ 10 (the rally car\'s index), carV 3; read back as the PREDSEDNIK',
      sv.car === 'predsednik' && sv.stored.carId === 'predsednik' && sv.stored.car <= 10 && sv.stored.car === sv.rally && sv.stored.carV === 3 && m5 === 'predsednik', JSON.stringify({ sv, m5 }));
    // (a big vehicle with a fill: its own cars and the fill's, Core.aiModel)
    const demo = await page.evaluate(() => { const g = window.__game, M = Core.MODELS.find(m => m.id === g.demoModel), F = M && M.field ? M.field.concat(M.fill || []) : null;
      return { id: g.demoModel, cat: M && M.cat, field: F, cars: g.demo.cars.map(c => c.m.id), ok: !!M && g.demo.cars.every(c => (M.oneMake ? [M.id] : F || ['kaze', 'vortex', 'pico', 'strega']).includes(c.m.id)) }; });
    T.check('the title demo: one category\'s vehicle picked, the AI in its field (a big vehicle\'s: its own cars and its fill\'s)', demo.ok && !!demo.cat, JSON.stringify(demo));
    // a record and a lap ghost of the retired model (stored by an older build): the LEV S's (its name on the boards, the ghost drawn as it)
    await page.evaluate(() => {
      localStorage.setItem('tdgp-records', JSON.stringify({ tracks: { 'pikes2@cs': { bestTime: 250.5, board: [{ name: 'Ana', car: 'STARO IME', carId: 'p206', time: 250.5, splits: [], date: 1700000000000, upg: {} }] } } }));
      localStorage.setItem('tdgp-ghost-' + progaRec() + '@cs', JSON.stringify({ v: 1, dt: 0.1, n: 3, t: 61.5, car: 'p206', color: 0xd81f2a, stripe: true, lap: 1, q0: [0, 0, 0], d: btoa(String.fromCharCode(...new Uint8Array(3 * 7 * 2))) }));
    });
    await load(JSON.stringify({ carV: 3, phys: 'cs', carId: 'kaze', car: 0, sound: 0, comm: 0, quali: 0, track: 'pikes', mode: 'tt' }));   // (Pikes Peak's time trial: its board)
    const bd = await page.evaluate(async () => { window.__game.onAction('to-board'); await window.__settled('board');
      return { rows: [...document.querySelectorAll('#board-body tbody tr')].map(tr => tr.textContent).filter(t => /Ana/.test(t)), old: /STARO IME/.test(document.getElementById('board-body').textContent) }; });
    await page.evaluate(() => { window.__game.S.mode = 'race'; });   // (the circuit raced, not its time trial: that keeps a ghost of its own)
    await startTrack(page, PROGA);
    const gh = await page.evaluate(() => window.__game.ghost);
    T.check('a record and a lap ghost of the retired model: the LEV S\'s (Pikes Peak\'s board and its Time Attack 1 class: "LEV S", never the stored name; the lap ghost of the circuit: the LEV S)',
      bd.rows.length === 2 && bd.rows.every(t => /LEV S/.test(t)) && !bd.old && !!gh && gh.car === 'levs' && gh.name === 'LEV S' && gh.lap === true, JSON.stringify({ bd, gh }));
    T.check('no page errors (saves)', !errors.length, errors.slice(0, 5).join(' | '));
    await ctx.close();
  }

  // 8. a championship started with the TITAN: its rivals the TITAN's field (fieldN TITANs, the rest its fill's cars); after "Izberi avto" to
  //    the LEV S, still that field in the next round's qualifying and race; the standings show them
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', name: 'Ana', carV: 3, carId: 'titan', quali: 0, damage: 1 }, { width: 480, height: 270 }, { init: SETTLE });
    const act = (a) => page.evaluate((a) => window.__game.onAction(a), a);
    const rivals = () => page.evaluate(() => { const r = window.__game.race; return { n: r.cars.length, cars: [...new Set(r.cars.filter(c => !c.isPlayer).map(c => c.m.id))].join(), me: r.player.m.id, champ: !!r.champ }; });
    await act('to-champ-nu'); await settle(page, 'champ');   // (Domači pokal: behind NEUPORABNO, a cup of the test tracks)
    const pick0 = await page.evaluate(() => document.getElementById('ch-diff').textContent);
    await page.evaluate(() => document.querySelector('[data-champ="domaci"]').click()); await act('champ-go');
    await page.waitForFunction(() => { const g = window.__game; return !!(g.race && g.race.champ && g.race.track.def.id === Core.CHAMPS.find(c => c.id === 'domaci').tracks[0]); }, null, { timeout: 90000 });
    const r1 = await rivals();
    await page.evaluate(async () => { const g = window.__game; g.pause(); for (let i = 0; i < 400 && g.phase !== 'done'; i++) { g.sim(1, true); if (i % 20 === 0) await new Promise(r => setTimeout(r, 0)); } });
    await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 60000 });
    await page.evaluate(() => document.getElementById('res-restart').click()); await settle(page, 'champ');
    const st = () => page.evaluate(() => ({ rows: [...document.querySelectorAll('#ch-body tbody tr')].map(r => r.children[2].textContent), mycar: document.getElementById('ch-mycar').textContent, diff: document.getElementById('ch-diff').textContent, saved: JSON.parse(localStorage.getItem('tdgp-champ') || 'null') }));
    const s1 = await st();
    const fm = await page.evaluate(() => { const M = Core.MODELS.find(m => m.id === 'titan'); return { own: M.fieldN, fill: M.fill.map(id => Core.MODELS.find(m => m.id === id).name), ids: [M.id].concat(M.fill).sort().join() }; });
    const ofField = (L) => L.every(c => c === 'TITAN' || fm.fill.includes(c));
    T.check(`a championship with the TITAN: round 1 against its full field (${fm.own} TITANs, the rest ${fm.fill.join(' and ')}); the standings: 20 drivers in those cars; the car kept with the championship`,
      /tekmeci: različni avti/.test(pick0) && r1.champ && r1.n === 20 && r1.cars.split(',').sort().join() === fm.ids && s1.rows.length === 20 && s1.rows.filter(c => c === 'TITAN').length === fm.own + 1 && ofField(s1.rows) && s1.saved.car === 'titan' && s1.saved.rounds[0].order.length + (s1.saved.rounds[0].dnf || []).length === 20,
      JSON.stringify({ pick0, r1, s1 }));
    // Izberi avto: the car screen (its button "Izberi", Nazaj back to the championship), the LEV S picked, back
    await act('champ-car'); await settle(page, 'car');
    const cs = await page.evaluate(() => ({ screen: window.__game.screen, next: document.getElementById('car-next').dataset.act + ':' + document.getElementById('car-next').textContent, back: document.getElementById('car-back').dataset.act }));
    await page.evaluate(() => { document.querySelector('#car-cats [data-cat="mali"]').click(); document.querySelector('#car-strip [data-car="' + Core.MODELS.findIndex(m => m.id === 'levs') + '"]').click(); }); await settle(page, 'car');
    await page.evaluate(() => document.getElementById('car-next').click()); await settle(page, 'champ');
    const s2 = await st();
    T.check('"Izberi avto": the car screen with "Izberi" (Nazaj back too), then the championship again with the LEV S; its rivals still the TITAN\'s field (the standings: its TITANs and fill cars, "tekmeci: različni avti")',
      cs.screen === 'car' && cs.next === 'car-champ:Izberi' && cs.back === 'car-champ' && s2.mycar === 'LEV S' && s2.rows.filter(c => c === 'TITAN').length === fm.own && s2.rows.includes('LEV S') && ofField(s2.rows.filter(c => c !== 'LEV S')) && /tekmeci: različni avti/.test(s2.diff) && await page.evaluate(() => window.__game.screen) === 'champ',
      JSON.stringify({ cs, s2: { rows: s2.rows, mycar: s2.mycar, diff: s2.diff } }));
    // round 2 with qualifying: sized and driven by the championship's TITAN field, the race too
    await page.evaluate(() => { window.__game.S.quali = 1; });
    await act('champ-go');
    await page.waitForFunction(() => { const g = window.__game; return !!(g.race && g.race.champ && g.race.track.def.id === 'gora' && g.race.quali); }, null, { timeout: 90000 });
    const q0 = await page.evaluate(() => window.__game.qual.n);
    // a destroyed car on the qualifying lap: the banner offers the lap again ("Ponovi krog"), which drives it again (the rivals' laps kept).
    // (Orodje za napake · Zadnji posnetki: a lap left once its recording has 2 s, js/napake.js RRP.min, asks first whether to keep it: Ne.
    // The 3 s simulated here end about there, so it asks or not by how long the frames after it took)
    const qb = await page.evaluate(async () => { const g = window.__game, raf = () => new Promise(q => requestAnimationFrame(q)); g.pause(); g.sim(3, true); g.race.player.dmg = 0.99; g.resume(); for (let i = 0; i < 6; i++) await raf();
      const el = document.getElementById('h-wreck'), b = document.getElementById('btn-retire'), P0 = g.race.player, drive = { show: el.classList.contains('show'), v: +P0.speed.toFixed(1) };
      for (let i = 0; i < 8; i++) { P0.vx = P0.vz = 0; await raf(); }   // (»Samo videz«: the banner only once the car stands)
      const o = { drive, show: el.classList.contains('show'), title: document.getElementById('h-wreck-t').textContent, btn: !b.classList.contains('off') && b.textContent };
      b.click(); const no = document.querySelector('#nk-vpr [data-v="ne"]'); if (no) no.click(); await raf();
      return Object.assign(o, { ask: !!no, quali: g.race.quali, dmg: g.race.player.dmg, back: Math.round(-g.race.player.dist), run: g.race.opts.qualiBack, banner: el.classList.contains('show') }); });
    T.check('qualifying, damage "Samo videz": a destroyed car still driving gets no banner; once it stands "VOZILO UNIČENO" with "Ponovi krog", which drives the lap again (a new car on the run-up)',
      !qb.drive.show && qb.drive.v > 3 && qb.show && qb.title === 'VOZILO UNIČENO' && qb.btn === 'Ponovi krog' && qb.quali && qb.dmg === 0 && qb.back > 0.8 * qb.run && !qb.banner, JSON.stringify(qb));
    await page.evaluate(() => { const g = window.__game; g.pause(); for (let i = 0; i < 300 && g.phase !== 'done'; i++) g.sim(1, true); g.resume(); });
    await page.waitForFunction(() => window.__game.screen === 'results', null, { timeout: 120000 });
    const qr = await page.evaluate(() => [...document.querySelectorAll('#res-table tbody tr')].map(r => r.children[2].textContent));
    await act('quali-go'); await page.waitForFunction(() => { const r = window.__game.race; return !!(r && r.champ && !r.quali); }, null, { timeout: 90000 });
    const r2 = await rivals();
    T.check('round 2 in the LEV S: qualifying with the TITAN\'s full field (sized and driven by the championship\'s car), the race after it the same field',
      q0 === 19 && qr.length === 20 && qr.filter(c => c === 'TITAN').length === fm.own && qr.includes('LEV S') && ofField(qr.filter(c => c !== 'LEV S')) && r2.n === 20 && r2.cars.split(',').sort().join() === fm.ids && r2.me === 'levs', JSON.stringify({ q0, qr, r2 }));
    // a championship started in the FORMULA ORKAN (a one-make class, no field of its own; kept after round 1) and the next round in the
    // LEV S: still its nineteen formulas (the standings, "tekmeci: 19× FORMULA ORKAN", the race)
    await page.evaluate(() => localStorage.setItem('tdgp-champ', JSON.stringify({ v: 1, id: 'domaci', diff: 1, car: 'formula', n: 19, rounds: [{ track: 'jezero', order: Core.champKeys(19), rain: 0 }] })));
    await page.reload(); await page.waitForFunction(() => window.__game, null, { timeout: 60000 });
    await page.evaluate(() => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === 'levs'); }); await act('to-champ'); await settle(page, 'champ');
    const s3 = await st();
    await act('champ-go');
    await page.waitForFunction(() => { const g = window.__game; return !!(g.race && g.race.champ && g.race.track.def.id === 'gora'); }, null, { timeout: 90000 });
    const r3 = await rivals();
    T.check('a championship started in the FORMULA ORKAN, round 2 in the LEV S: its rivals still formulas (the standings: nineteen, "tekmeci: 19× FORMULA ORKAN"; the race: nineteen)',
      s3.mycar === 'LEV S' && /tekmeci: 19× FORMULA ORKAN/.test(s3.diff) && s3.rows.filter(c => c === 'FORMULA ORKAN').length === 19 && r3.n === 20 && r3.cars === 'formula' && r3.me === 'levs',
      JSON.stringify({ s3: { rows: s3.rows, mycar: s3.mycar, diff: s3.diff }, r3 }));
    T.check('no page errors (championship)', !errors.length, errors.slice(0, 5).join(' | '));
    await ctx.close();
  }

  // 9. the commentator's destruction lines (the game's calls recorded; the KOZOROG: its parts by their names); a destroyed car (the
  //    KAZE RS): VOZILO UNIČENO with Odstopi (the second tap retires), the results with Odstop, no record; Ogled vozila there
  {
    const { ctx, page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', shadows: 0, camera: 'chase', carV: 3, carId: 'kozorog', damage: 2, track: PROGA }, { width: 844, height: 390 }, { init: SETTLE });
    await page.evaluate(() => { window.__said = []; const o = Comm.say; Comm.say = (k, v, p, q) => { window.__said.push({ k, v: v ? JSON.parse(JSON.stringify(v)) : null, t: window.__game.race ? +window.__game.race.time.toFixed(2) : 0 }); return o(k, v, p, q); }; });
    await startTrack(page, PROGA);
    const said = () => page.evaluate(() => window.__said.map(s => s.k + (s.v && (s.v.part || s.v.wheel || s.v.a) ? ':' + (s.v.part || s.v.wheel || s.v.a) : '')));
    // the commentator: run, then the player's door, the rivals' troubles near the player (the player's wheel last: it ends the game)
    const c1 = await page.evaluate(() => {
      const g = window.__game, r = g.race, P = r.player; g.pause(); g.sim(9, true);
      window.__said.length = 0;
      Core.detachPart(P, 'doorL'); g.sim(0.5, true);
      const near = r.cars.filter(c => c !== P).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z));
      Core.detachPart(near[0], 'wheelFR'); g.sim(0.5, true);
      r.retire(near[2]); g.sim(0.5, true);
      near[1].dmg = 0.99; r.retire(near[1]); near[1].wreck.stop = true; near[1].vx = near[1].vz = 0; g.sim(0.5, true);   // (a total wreck, out and parked: on fire, Render.burning, never while it drives; its retirement's line rests, cool('rivalWreck'))
      return { names: near.slice(0, 3).map(c => c.name), d: near.slice(0, 3).map(c => Math.round(Math.hypot(c.x - P.x, c.z - P.z))) };
    });
    const k1 = await said();
    T.check('the commentator: the player\'s part by its name ("left door"); near rivals: a lost wheel, a fire, a retirement (their names)',
      k1.includes('partLost:left door') && k1.includes('rivalWheel:' + c1.names[0]) && k1.includes('fire:' + c1.names[1]) && k1.includes('rivalWreck:' + c1.names[2]),
      JSON.stringify({ k1, c1 }));
    // a repair (or the marshals' refit) starts the counts afresh: the same part again is said again
    const k2 = await page.evaluate(() => { const g = window.__game, r = g.race, P = r.player; window.__said.length = 0; r.repairCar(P); g.sim(7, true);
      // (a knock in those 7 s can cost the car another part, told then: the part's line rests 6 s from that one, game.js cool('part'))
      for (let k = 0; k < 4; k++) { const pl = window.__said.filter(s => s.k === 'partLost').pop(); if (!pl || r.time - pl.t >= 6.2) break; g.sim(pl.t + 6.2 - r.time, true); }
      Core.detachPart(P, 'doorL'); g.sim(0.5, true); return window.__said.map(s => s.k + ':' + ((s.v && s.v.part) || '')); });
    T.check('after a repair the same lost part is told again', k2.includes('partLost:left door'), JSON.stringify(k2));
    // the player's wheel (the wheel rule, game.js WHEEL_RULE; the user, 9. 11. 2026: »Ko ti enkrat odpade kolo, je igre konec«): said by its
    // name ("rear left wheel"), never "on three wheels": the car stops there, retires, and the game is over (wheels.test.mjs). In a race of
    // its own with no rivals (the menu's Opponents 0): with them a rival's knock (rivalWheel, contact) set the stopped wreck moving again
    // in some runs (74 km/h on one branch, 1 on another, 23. 11. 2026); the field back as it was for the races after it
    const riv0 = await page.evaluate(() => { const S = window.__game.S, v = S.rivals; S.rivals = 0; return v; });
    await startTrack(page, PROGA);
    const k3 = await page.evaluate(() => { const g = window.__game, r = g.race, P = r.player; g.pause(); g.sim(8, true); window.__said.length = 0;
      if (r.cars.length !== 1) return { cars: r.cars.length };
      Core.detachPart(P, 'wheelRL'); let kmh = null; for (let t = 0; t < 6; t += 0.1) { g.sim(0.1, true); if (kmh == null && P.wreck && P.wreck.rule && P.wreck.rule.over) kmh = Math.round(P.speed * 3.6); }
      return { over: !!(P.wreck && P.wreck.rule && P.wreck.rule.over), out: r.isOut(P), kmh }; });
    const k3s = await said();
    T.check('the player\'s wheel by its name ("rear left wheel"), never "on three wheels": the car stops, retires and the game is over',
      k3s.includes('wheelLost:rear left wheel') && !k3s.includes('threeWheels') && k3.over && k3.out && k3.kmh === 0, JSON.stringify({ k3s, k3 }));
    // destroyed: VOZILO UNIČENO, the wreck and the fire said; Odstopi asks, then retires. A new race with the KAZE RS and »Odpadlo kolo:
    // Dirka teče naprej« (S.wheelOver 0: no wheel rule). In a race at Vklop every vehicle is under the rule (game.js WHEEL_RULE: the ones
    // with a kit of parts since 1. 11. 2026, the 11 older models since 13. 11. 2026, paket-p K): at 80 % it loses a wheel and the game is
    // over, KONEC IGRE (wheels.test.mjs, wheels.test.js 12), so a destroyed car that may still retire is one of a race without the rule
    // (the km driven: against the km before this race, not a fixed sum of this page's races: of each race's 9 s the grid takes 5.8 to 6.7 s
    // (the intro 1.3 s, the lights 4 s, their hold 0.5 to 1.4 s by chance, less the frames drawn before the pause), so the sum of the three
    // was 0.26 km on a slow runner and 0.3 km and more on others, 27. 11. 2026; at least 2.3 s of this race are driven either way)
    const km0 = await page.evaluate((v) => { const g = window.__game; g.S.car = 0; g.S.wheelOver = 0; g.S.rivals = v; return g.stats.km; }, riv0); await startTrack(page, PROGA);
    const st0 = await page.evaluate(() => { const g = window.__game; g.pause(); g.sim(9, true); return g.stats; });
    const w = await page.evaluate(async () => {
      const g = window.__game, r = g.race, P = r.player; window.__said.length = 0;
      if (P.wreck) P.wreck.rule = null;   // (since 24. 12. 2026 the 11 older cars are under the wheel rule too: taken off here, the screen of a race without it, a time trial's)
      Core.wreckCar(P); g.sim(1, true); g.resume(); for (let i = 0; i < 6; i++) await new Promise(q => requestAnimationFrame(q));
      const el = document.getElementById('h-wreck'), b = document.getElementById('btn-retire');
      return { car: P.m.id, show: el.classList.contains('show') && getComputedStyle(el).display !== 'none', title: document.getElementById('h-wreck-t').textContent, btn: !b.classList.contains('off') && b.textContent,
        rule: !!(P.wreck && P.wreck.rule), said: window.__said.map(s => s.k) };
    });
    T.check('destroyed (the KAZE RS, »Dirka teče naprej«: no wheel rule): "VOZILO UNIČENO" under the minimap with "Odstopi"; the wreck said, no fire while it still drives',
      w.car === 'kaze' && !w.rule && w.show && w.title === 'VOZILO UNIČENO' && w.btn === 'Odstopi' && w.said.includes('wreck') && !w.said.includes('fireMe'), JSON.stringify(w));
    const p0 = await page.evaluate(() => { window.__game.pause(); const b = document.getElementById('pause-retire'); const v = !b.classList.contains('off'); window.__game.resume(); return v; });
    // the pause over it (a phone 667×375 on its side: the banner's Odstopi sat right under the pause's "Ponovi dirko", which took the tap):
    // no banner seen through the pause; back in the race it is there again
    await resize(page, 667, 375);
    const pz = await page.evaluate(async () => { const g = window.__game, raf = () => new Promise(q => requestAnimationFrame(q)), el = document.getElementById('h-wreck'), b = document.getElementById('btn-retire');
      for (let i = 0; i < 3; i++) await raf();
      const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, on = { show: el.classList.contains('show'), w: Math.round(r.width) };
      g.pause(); await raf(); await raf();
      const hit = document.elementFromPoint(x, y), p = { screen: g.screen, disp: getComputedStyle(el).display, bw: Math.round(b.getBoundingClientRect().width), hit: hit && (hit.id || hit.className), under: !!(hit && hit.closest('#s-pause')) };
      g.resume(); for (let i = 0; i < 4; i++) await raf();
      return { on, p, back: el.classList.contains('show') && getComputedStyle(el).display !== 'none' && b.textContent === 'Odstopi' }; });
    await resize(page, 844, 390);
    T.check('667×375: the pause hides the banner (no Odstopi seen through it where the pause\'s own button takes the tap); back in the race it is there again',
      pz.on.show && pz.on.w > 0 && pz.p.screen === 'pause' && pz.p.disp === 'none' && pz.p.bw === 0 && pz.p.under && pz.back, JSON.stringify(pz));
    const tap1 = await page.evaluate(() => { document.getElementById('btn-retire').click(); return { btn: document.getElementById('btn-retire').textContent, screen: window.__game.screen }; });
    const tap2 = await page.evaluate(async () => { document.getElementById('btn-retire').click(); await window.__settled('results'); const g = window.__game, r = g.race;
      const me = document.querySelector('#res-table tr.me'); return { screen: g.screen, phase: g.phase, title: document.getElementById('res-title').textContent, pos: document.getElementById('res-pos').textContent, sub: document.getElementById('res-sub').textContent,
        row: me && [...me.children].map(td => td.textContent), dnfRow: !!(me && me.classList.contains('dnf')), out: r.isOut(r.player), rec: JSON.parse(localStorage.getItem('tdgp-records') || '{}'), said: window.__said.map(s => s.k),
        st: g.stats, stored: JSON.parse(localStorage.getItem('tdgp-stats') || 'null'),
        last: (() => { const rows = [...document.querySelectorAll('#res-table tbody tr')], i = rows.findIndex(x => x.classList.contains('dnf')); return i >= 0 && rows.slice(i).every(x => x.classList.contains('dnf')); })() }; });
    const rec = tap2.rec.tracks && tap2.rec.tracks[progaRec() + '@cs'];
    T.check('Odstopi: the first tap asks ("Res odstopiš?"), the race goes on; the pause offers it too',
      tap1.btn === 'Res odstopiš?' && tap1.screen === 'none' && p0, JSON.stringify({ tap1, p0 }));
    T.check('the second tap: retired, the results ("Odstop", no place), the player among the retired at the end with "Odstop" instead of a time; no race time or place in the records; the commentator says so',
      tap2.screen === 'results' && tap2.title === 'Odstop' && tap2.pos === '✕' && /^Odstop v 1\. krogu/.test(tap2.sub) && tap2.row && tap2.row[0] === '–' && tap2.row[3] === 'Odstop' && tap2.dnfRow && tap2.last && tap2.out && !(rec && (rec.bestRace || rec.bestPos)) && tap2.said.includes('retired'),
      JSON.stringify({ tap2: Object.assign({}, tap2, { rec, st: undefined, stored: undefined }) }));
    const S1 = tap2.st;
    T.check('retired in the statistics: one race more (saved), never a finish: no win, podium or fastest lap, the track not raced to the line, no achievement of the finish (Prvi cilj, Brez praske, Napadalec); the km and the time as driven',
      S1.races === st0.races + 1 && tap2.stored && tap2.stored.races === S1.races && S1.wins === st0.wins && S1.podiums === st0.podiums && S1.fl === st0.fl && !S1.tracks[PROGA] &&
      !S1.ach.first && !S1.ach.cleanRace && !S1.ach.overtake && !S1.ach.win && st0.km > km0 && S1.km >= st0.km && S1.time >= st0.time,
      JSON.stringify({ km0: +km0.toFixed(3), st0: { races: st0.races, wins: st0.wins, km: +st0.km.toFixed(2), tracks: st0.tracks, ach: Object.keys(st0.ach) }, st1: { races: S1.races, wins: S1.wins, podiums: S1.podiums, km: +S1.km.toFixed(2), tracks: S1.tracks, ach: Object.keys(S1.ach) } }));
    // Ogled vozila: the photo mode on the player's car, up close, from over the road (the retired car stands on the run-off: not from the
    // far side of it); held upright the same, close (the 24 mm lens); back to the results
    const view = () => page.evaluate(async () => { const g = window.__game, r = g.race, P = r.player, T = r.track, W = P.wreck;
      for (let i = 0; i < 40 && !W.stop; i++) g.sim(1, true);
      document.getElementById('res-view').click(); await window.__settled('photo');
      const s = Render.cam.shot, d = s ? Math.hypot(s.px - P.x, s.pz - P.z) : -1, q = s ? T.query(s.px, s.pz, P.q.i, {}) : { d: NaN }, scr = g.screen, lens = document.getElementById('ph-lens').textContent;
      g.onAction('ph-exit'); await window.__settled('results');
      return { scr, d: +d.toFixed(1), stop: W.stop, carD: +P.q.d.toFixed(1), camD: +q.d.toFixed(1), halfW: T.w, lens, back: g.screen }; });
    const v = await view();
    await resize(page, 390, 844);
    const vu = await view();
    T.check('"Ogled vozila" on the results: the photo mode on the player\'s car up close (the retired car off the road: the camera over the road, within its half-width + 3 m), back to the results; upright too, closer than 12 m with the 24 mm lens',
      v.scr === 'photo' && v.d > 4 && v.d < 18 && v.stop && Math.abs(v.carD) > v.halfW && Math.abs(v.camD) <= v.halfW + 3 && v.back === 'results' &&
      vu.scr === 'photo' && vu.d > 4 && vu.d < 12 && /24 mm/.test(vu.lens) && Math.abs(vu.camD) <= vu.halfW + 3 && vu.back === 'results', JSON.stringify({ v, vu }));
    await resize(page, 844, 390);
    // every new pool of the commentator has its lines, the names filled in
    const pools = await page.evaluate(() => { Comm.setEnabled(true); Comm.setSpeech(true); const out = {};
      for (const k of ['wheelLost', 'threeWheels', 'wreck', 'fireMe', 'retired', 'rivalWheel', 'rivalWreck', 'fire']) { const it = Comm.say(k, { a: 'Plazma', wheel: 'front left wheel' }, 9); out[k] = it ? it.text : null; }
      Comm.stop(); Comm.setEnabled(false); return { avail: Comm.available(), out }; });
    T.check('the commentator\'s new pools (wheelLost, threeWheels, wreck, fireMe, retired, rivalWheel, rivalWreck, fire): lines with the names filled in',
      pools.avail && Object.values(pools.out).every(t => typeof t === 'string' && t.length > 12 && !/[{}]/.test(t)) && /front left wheel/.test(pools.out.wheelLost) && /Plazma/.test(pools.out.rivalWreck), JSON.stringify(pools));
    T.check('no page errors (retiring)', !errors.length, errors.slice(0, 5).join(' | '));
    await ctx.close();
  }
} catch (e) {
  T.check('test ran through', false, e.stack || String(e));
} finally {
  await browser.close();
  await srv.close();
}
T.done();
