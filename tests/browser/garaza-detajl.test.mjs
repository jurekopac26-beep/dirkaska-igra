// The garage's detailed models and the damage from the race (docs/garaza-detajl.md, js/garaza-detajl/):
// 1. The list: every id in js/garaza-detajl/seznam.js has its file and every car's file is on the list.
// 2. The snapshot (js/game.js skodaOf): the zones, the lost parts by their garage names, the torn wheels; knocks not repaired add up;
//    an undamaged car leaves none.
// 3. The garage: the detailed model loads without an error, its meshes carry a zone (a wheel's parts the wheel, kolo-N), nothing black, within the garage's budget
//    (the 'visoka' level: 120 draw calls, 400 thousand vertices a car); the damage shows (dents, the lost parts and the wheel hidden, the cracks in the
//    third way), Popravi shows only on a damaged car and clears it, in the career too.
// 4. The same state as at the finish (decision of 4. 12.): the snapshot's dirka block (Render.stanjeOf) replayed in the garage (Render.garageState):
//    the same dents, parts, wheel, dirt, mud and scratches; Popravi keeps the dirt, the wash keeps the damage.
//   node tests/browser/garaza-detajl.test.mjs
// @run 120 s
// @run with ^js\/garaza-detajl\/|^js\/(garage|garage3d|game)\.js$|^css\/garage\.css$|^garaza\.html$
import fs from 'node:fs';
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('the garage\'s detailed models and the race\'s damage');
const DIR = new URL('../../js/garaza-detajl/', import.meta.url);
const list = (/GarazaSeznam\s*=\s*(\[[^\]]*\])/.exec(fs.readFileSync(new URL('seznam.js', DIR), 'utf8')) || [])[1];
const ids = (list || '').match(/[a-z0-9_-]+/g) || [];
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.js') && f !== 'seznam.js' && f !== 'osnova.js').map(f => f.slice(0, -3)).sort();
T.check('the list and the files agree', ids.length > 0 && ids.slice().sort().join() === files.join(), ids.join() + ' | ' + files.join());
for (const id of files) { const s = fs.readFileSync(new URL(id + '.js', DIR), 'utf8'); T.check(id + ' registers itself', s.includes(`GarazaDetajl['${id}']`) || s.includes(`GarazaDetajl.${id} `)); }

const SK = { dmg: 0.7, cona: { spredaj: 0.8, zadaj: 0.2, levo: 0.6, desno: 0.5, streha: 0.3 }, lost: ['odbijac-spredaj', 'pokrov-motorja', 'vrata-desno', 'luc-spredaj-desno'], kolesa: [false, true, false, false], praske: 0.8 };
const noise = (t) => /GL Driver|readback|willReadFrequently/.test(t);
const srv = await serve();
const browser = await launch();
try {
  { // 2.
    const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'low', camera: 'chase' }, { width: 640, height: 360 });
    const r = await page.evaluate(() => {
      const M = Core.MODELS.find(m => m.id === 'kolibri'), PT = Core.partsOf(M), wk = Object.keys(PT).find(k => PT[k].wh === 1), f = window.__game.skodaOf;
      const P = { m: M, dmg: 0.4, dz: [0.6, 0, 0.3, 0], roofDmg: 0.1, lost: { doorL: 1, hood: 1 }, winOut: [1, 0, 0, 0], lightOut: [0, 0, 0, 1], repairN: 0 }; if (wk) P.lost[wk] = 1;
      const a = f(P, null), b = f({ m: M, dmg: 0.1, dz: [0, 0.5, 0, 0], roofDmg: 0, lost: {}, repairN: 0 }, a), c = f({ m: M, dmg: 0.1, dz: [0, 0.5, 0, 0], roofDmg: 0, lost: {}, repairN: 1 }, a);
      // the exact state (skoda.dirka, the decision of 4. 12.): the renderer's knocks, dirt and scratches with the core's parts
      const st = { k: 0.62, blato: 0.4, scr: 0.3, strgi: null, xOn: false, udarci: [{ lx: 1.2, lz: -0.6, amt: 0.2 }, { lx: -1, lz: 0.5, amt: 0.1, old: 1 }] };
      const st2 = { k: 0.2, blato: 0.1, scr: 0.35, strgi: null, xOn: false, udarci: [{ lx: -1, lz: 0.5, amt: 0.1, old: 1 }, { lx: 0.3, lz: 0.8, amt: 0.15 }] };
      const da = f(P, null, st), db = f({ m: M, dmg: 0.1, dz: [0, 0.5, 0, 0], roofDmg: 0, lost: {}, repairN: 0 }, da, st2), dc = f({ m: M, dmg: 0.1, dz: [0, 0.5, 0, 0], roofDmg: 0, lost: {}, repairN: 1 }, da, st2);
      const umaz = f({ m: M, dmg: 0, dz: [0, 0, 0, 0], roofDmg: 0, lost: {}, repairN: 0 }, null, st2);
      // (#2098 K219: the vehicles with no glass at all, an empty list of panes: no glass on the garage's list, an older save's neither; the lamps stay)
      const brez = ['mravlja', 'srsen', 'hudournik', 'formula'].map(id => { const B = Core.MODELS.find(m => m.id === id), Q = { m: B, dmg: 0.5, dz: [0.9, 0.9, 0.9, 0.9], roofDmg: 0, lost: {}, winOut: [1, 1, 1, 1], lightOut: [0, 0, 0, 1], repairN: 0 };
        const s1 = f(Q, null, st), s2 = f(Q, { dmg: 0.2, cona: {}, lost: ['steklo-spredaj', 'steklo-levo', 'luc-spredaj-levo'], kolesa: [], praske: 0 }); return { id, l1: s1 && s1.lost, okna: s1 && s1.dirka && s1.dirka.okna, l2: s2 && s2.lost }; });
      return { brez, wk, a, b, c, da: da && da.dirka, db: db && db.dirka, dc: dc && dc.dirka, umaz, nic: f({ m: M, dmg: 0, dz: [0, 0, 0, 0], roofDmg: 0, lost: {} }, null) };
    });
    T.check('the exact state: the knocks, the dirt, the parts', r.da && r.da.k === 0.62 && r.da.blato === 0.4 && r.da.scr === 0.3 && r.da.udarci.length === 2 && r.da.lost.includes('doorL') && r.da.okna[0] === 1 && r.da.luc[3] === 1, JSON.stringify(r.da));
    T.check('the exact state, not repaired: the knocks add up (the next race\'s old ones not twice), the dirt the last race\'s', r.db && r.db.udarci.length === 3 && r.db.k === 0.2 && r.db.lost.includes('doorL') && r.db.okna[0] === 1, JSON.stringify(r.db));
    T.check('the exact state, repaired in the pits: only that race\'s', r.dc && r.dc.udarci.length === 2 && !r.dc.lost.length, JSON.stringify(r.dc));
    T.check('a dirty car with no damage keeps its dirt (no damage to repair)', r.umaz && r.umaz.dirka && r.umaz.dirka.k === 0.2 && r.umaz.dmg === 0 && !r.umaz.lost.length, JSON.stringify(r.umaz));
    T.check('the snapshot: the zones', r.a && r.a.dmg === 0.4 && r.a.cona.spredaj === 0.6 && r.a.cona.levo === 0.3 && r.a.cona.streha === 0.1 && r.a.cona.zadaj === 0, JSON.stringify(r.a && r.a.cona));
    T.check('the snapshot: the lost parts by the garage\'s names', r.a && ['vrata-levo', 'pokrov-motorja', 'steklo-spredaj', 'luc-zadaj-desno'].every(n => r.a.lost.includes(n)), JSON.stringify(r.a && r.a.lost));
    T.check('K219: the four vehicles with no glass: no glass on the list (the old groups broken), none in the exact state, an older save\'s glass dropped, the lamps kept',
      r.brez.length === 4 && r.brez.every(b => b.l1 && b.l1.join() === 'luc-zadaj-desno' && b.okna && b.okna.join('') === '0000' && b.l2 && b.l2.join() === 'luc-spredaj-levo,luc-zadaj-desno'), JSON.stringify(r.brez));
    T.check('the snapshot: the torn wheel', !r.wk || (r.a.kolesa[1] === true && r.a.kolesa.filter(Boolean).length === 1 && !r.a.lost.includes(r.wk)), r.wk + ' ' + JSON.stringify(r.a && r.a.kolesa));
    T.check('knocks not repaired add up', r.b && r.b.dmg === 0.4 && r.b.cona.spredaj === 0.6 && r.b.cona.zadaj === 0.5 && r.b.lost.includes('vrata-levo'), JSON.stringify(r.b));
    T.check('repaired in the pits: only what it finished with', r.c && r.c.dmg === 0.1 && r.c.cona.spredaj === 0 && !r.c.lost.length, JSON.stringify(r.c));
    T.check('an undamaged car leaves none', r.nic === null);
    T.check('the game: no errors', errors.length === 0, errors.slice(0, 3).join(' | '));
    await page.close();
  }
  const DK = { k: 0.7, blato: 0.6, scr: 0.55, udarci: [{ lx: 1.5, lz: -0.5, amt: 0.25 }, { lx: 0.2, lz: 0.85, amt: 0.2 }, { lx: -1.6, lz: 0.3, amt: 0.15 }], lost: ['doorR', 'hood'], luc: [1, 0, 0, 0], okna: [0, 0, 0, 1], wl: 2, roof: 0.1, dmg: 0.7, dz: [0.8, 0.2, 0.3, 0.6], cd: [0.4, 0, 0, 0] };
  for (const [mode, sk] of [['', null], ['a', SK], ['b', SK], ['c', SK], ['d', Object.assign({}, SK, { dirka: DK })]]) { // 3. (d: the exact state of the race, in the default way)
    const page = await browser.newPage({ viewport: { width: 430, height: 880 } }), errs = [], nm = mode ? 'damage ' + mode : 'no damage';
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !noise(m.text())) errs.push(m.text()); });
    await page.addInitScript((sk) => { if (localStorage.getItem('apex-garage')) return;
      const c = { v: 1, on: true, money: 50000, cars: ['pico', 'kolibri'], upg: {}, earned: 0, races: 0, wins: 0, garage: { car: 'kolibri', cars: {} } }; if (sk) c.skoda = { kolibri: sk };
      localStorage.setItem('tdgp-career', JSON.stringify(c)); localStorage.setItem('apex-garage', JSON.stringify({ v: 2, g: 1, mode: 'game', car: 'kolibri', lang: 'sl', sound: false, demo: false, guide: 1, flag: '' })); }, sk);
    await page.goto(srv.base + '/garaza.html' + (mode && mode !== 'd' ? '?skoda=' + mode : ''));
    await page.waitForFunction(() => window.__garage && Garage3D.ready, null, { timeout: 240000 });
    await page.waitForFunction(() => { const c = __garage.G.cur; return c && c.gd && c.gd.detajl; }, null, { timeout: 30000 }).catch(() => {});
    const st = () => page.evaluate(() => { const c = __garage.G.cur, gd = c.gd || {}, bad = [], dark = []; let n = 0;
      for (const R of gd.obj || []) R.traverse(o => { if (!o.isMesh) return; n++; if (GarazaOsnova.CONE.indexOf(o.userData.cona) < 0 && !/^kolo-[0-3]$/.test(o.userData.del || '')) bad.push(o.name);
        const k = o.material && o.material.color; if (k && Math.max(k.r, k.g, k.b) < 0.12) dark.push(o.material.name || k.getHexString()); });
      const hid = []; for (const R of gd.obj || []) R.traverse(o => { if (o.isMesh && !o.visible && o.userData.del) hid.push(o.userData.del); });
      return { id: c.M.id, det: !!gd.detajl, dirt: c.v.dirtU && +c.v.dirtU.value.toFixed(3), mud: c.v.dirtW && +c.v.dirtW.value.toFixed(3), scr: c.v.scrU && +c.v.scrU.value.toFixed(3), n, bad, dark, stev: gd.stevilke, stanje: gd.stanje, hid, wheels: c.wheels.map(w => w.obj.visible), pop: !document.getElementById('g-popravi').hidden,
        car: JSON.parse(localStorage.getItem('tdgp-career') || '{}') }; });
    const s = await st();
    if (!mode) {
      T.check('the detailed model loads', s.id === 'kolibri' && s.det && s.n > 5, JSON.stringify({ id: s.id, n: s.n }));
      T.check('every mesh has a zone (or is a wheel\'s part)', s.bad.length === 0, s.bad.join());
      T.check('nothing black', s.dark.length === 0, s.dark.join());
      T.check('within the garage\'s budget', s.stev && s.stev.klici <= 120 && s.stev.oglisca <= 400000, JSON.stringify(s.stev));
      T.check('no damage: nothing shown, no Popravi', !s.stanje && !s.pop && s.wheels.every(Boolean));
    } else {
      T.check(nm + ': shown, with Popravi', s.stanje && s.stanje.udrtine && s.pop, JSON.stringify(s.stanje));
      if (mode === 'd') { /* below */ }
      else if (mode === 'a') T.check(nm + ': dents only, every part and wheel there', s.stanje.nacin === 'udrtine' && !s.stanje.skriti.length && s.wheels.every(Boolean) && !s.hid.length);
      else T.check(nm + ': the lost parts and the wheel hidden', SK.lost.every(n => s.stanje.skriti.includes(n)) && s.wheels.join() === 'true,false,true,true' && s.hid.includes('vrata-desno'), JSON.stringify([s.stanje.skriti, s.wheels, s.hid]));
      if (mode === 'd') {
        T.check(nm + ': the race\'s state, everything shown whatever the way', s.stanje.nacin === 'dirka' && s.stanje.udarci === 3 && SK.lost.every(n => s.stanje.skriti.includes(n)) && s.stanje.razpoke >= 0 && s.wheels.join() === 'true,false,true,true', JSON.stringify(s.stanje));
        T.check(nm + ': the dirt (exactly the race\'s, Matej 5. 12.), the mud and the scratches as the race left them', s.dirt === 0.7 && s.mud === 0.6 && s.scr === 0.55, JSON.stringify([s.dirt, s.mud, s.scr]));
        await page.click('#g-popravi');
        const ok = await page.waitForFunction(() => { const c = __garage.G.cur, k = JSON.parse(localStorage.getItem('tdgp-career') || '{}').skoda; return c.gd && c.gd.stanje && !c.gd.stanje.udrtine && document.getElementById('g-popravi').hidden && k && k.kolibri && k.kolibri.dirka && !k.kolibri.dirka.udarci.length; }, null, { timeout: 90000 }).then(() => true, () => false);
        const z = await st();
        T.check(nm + ': Popravi repairs it, the dirt stays (no Popravi for dirt)', ok && z.wheels.every(Boolean) && !z.hid.length && z.dirt === 0.7 && z.scr === 0 && z.car.skoda.kolibri.dirka.k === 0.7, JSON.stringify([z.stanje, z.dirt, z.scr, z.car.skoda]));
        const w = await page.evaluate(() => { const O = GarazaOsnova, s = JSON.parse(localStorage.getItem('tdgp-career')).skoda.kolibri, d = { dmg: 0.5, cona: { spredaj: 0.5 }, lost: [], kolesa: [0, 0, 0, 0], praske: 0, dirka: { k: 0.5, blato: 0.2, udarci: [] } };
          return { a: O.oprano(s), b: O.oprano(d), u0: O.umazanija({ k: 0.7 }, { clean: 0.2 }), u1: O.umazanija(null, { clean: 0.6 }), u2: O.umazanija({ k: 0 }, { clean: 1 }) }; });
        T.check(nm + ': washed: the dirt alone, gone; with damage the damage stays, the dirt gone', w.a === null && w.b && w.b.dmg === 0.5 && w.b.dirka.k === 0 && w.b.dirka.blato === 0 && w.u0 === 0.7 && Math.abs(w.u1 - 0.3) < 1e-9 && w.u2 === 0, JSON.stringify(w));
      }
      if (mode === 'c') T.check(nm + ': the cracks in the glass', s.stanje.nacin === 'steklo' && s.stanje.razpoke > 0, String(s.stanje.razpoke));
      if (mode === 'b') {
        await page.click('#g-popravi');
        const ok = await page.waitForFunction(() => { const c = __garage.G.cur; return c.gd && !c.gd.stanje && document.getElementById('g-popravi').hidden && !(JSON.parse(localStorage.getItem('tdgp-career') || '{}').skoda); }, null, { timeout: 90000 }).then(() => true, () => false);
        const z = await st();
        T.check('Popravi clears the damage, in the career too', ok && z.wheels.every(Boolean) && !z.hid.length && !z.car.skoda, JSON.stringify([z.stanje, z.pop, z.car.skoda, z.car.money]));
        await page.reload(); await page.waitForFunction(() => window.__garage && Garage3D.ready && __garage.G.cur && __garage.G.cur.gd, null, { timeout: 240000 });
        const y = await st(); T.check('repaired: still so after a reload', !y.stanje && !y.pop, JSON.stringify(y.stanje));
      }
    }
    T.check(nm + ': no errors or warnings', errs.length === 0, errs.slice(0, 3).join(' | '));
    await page.close();
  }
} finally { await browser.close(); srv.close && srv.close(); }
T.done();
