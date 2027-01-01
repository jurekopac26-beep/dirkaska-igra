// P23: what a big knock on an end looks like, on the player's car and on a rival. That end's whole pane is gone (no frost, no drawn cracks: the
// opening dark and matte on a body with no cabin, the pane's picture empty on a kit car), the lamp on the side struck is dark and the other one
// still lit, its pieces lie on the road; Race.repairCar gives the car back whole.
// KAZE RS and the electric one (two of the 11, no cabin), GAMS (a kit car) as the player; the rival whoever it is.
//   node tests/browser/luci-stekla.test.mjs
// @run 70 s
// @run with ^js\/(render|core)\.js$
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

const T = checker('luci-stekla'), srv = await serve(), browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'high', shadows: 0, camera: 'chase', damage: 2 }, { width: 640, height: 360 }, { seed: 7 });
  for (const id of ['kaze', 'ev', 'gams']) {
    await page.evaluate((id) => { window.__game.S.car = Core.MODELS.findIndex(m => m.id === id); }, id);
    await startTrack(page, 'jezero');
    const res = await page.evaluate(() => {
      const g = window.__game, R = g.race, P = R.player; g.pause(); g.sim(1, true);
      const frame = (c) => { for (let k = 0; k < 3; k++) Render.frame(1 / 60, 1, c, 'chase', {}); };
      const sum = (a, tris, d) => { let s = 0; for (const t of tris) for (let q = 0; q < 9; q++) s += a[t * 9 + q]; return s / (tris.length * 9); };
      const look = (c) => { const v = Render.viewOf(c), A = v.body.geometry.attributes, tail = v.tail.geometry;
        const o = { kit: !!v.kit, br: [0, 1, 2, 3].map(k => v.lightBroken[k] ? 1 : 0).join(''), win: [0, 1, 2, 3].map(k => v.winBroken[k] ? 1 : 0).join(''), cracks: v.crack.map(q => q && q.visible !== false ? 1 : 0).join('') };
        if (v.kit) { o.tail = (v.kit.tailOut.L ? 1 : 0) + '' + (v.kit.tailOut.R ? 1 : 0); o.picR = v.xpB && v.xpB.R != null ? v.xpB.R : null; }
        else { o.matte = [0, 1].map(k => A.aIn && v.glassTris[k].length ? v.glassTris[k].every(t => A.aIn.array[t * 3] === 192) ? 1 : 0 : 0).join('');
          o.groups = tail.groups.map(q => q.count); o.mats = Array.isArray(v.tail.material) ? v.tail.material.length : 1;
          if (v.tailMs && tail.index) { const p = tail.attributes.position.array, z = (q) => { let s = 0; for (let i = q.start; i < q.start + q.count; i++) s += p[tail.index.array[i] * 3 + 2]; return s / q.count; }; o.z = tail.groups.map(z); } }
        return o; };
      const hit = (c, u, w) => { Core.applyDamage(c, 3.5 / Core.hitsOf(c.m) / (c.m.dmgK || 1), u * c.m.len / 2, w * c.m.wid / 2); };
      const go = (c) => { frame(c); const a = look(c); hit(c, -1, 0.9); frame(c); const b = look(c); hit(c, 1, -0.9); frame(c); const d = look(c);
        R.repairCar(c); frame(c); const e = look(c); return { id: c.m.id, a, b, d, e }; };
      const riv = R.cars.find(c => c !== P && c.m.id !== P.m.id) || R.cars.find(c => c !== P);
      return { me: go(P), riv: go(riv) };
    });
    for (const [who, r] of [['the player', res.me], ['a rival', res.riv]]) {
      const nm = `${who} (${r.id})`, s = JSON.stringify(r);
      T.check(`${nm}: whole before`, r.a.br === '0000' && r.a.win === '0000', s);
      T.check(`${nm}: rear right struck: the rear window and the right tail lamp, no other`, r.b.br === '0001' && r.b.win[1] === '1' && r.b.win[0] === '0', s);
      if (r.b.kit) T.check(`${nm}: its right side of the tail is out, the left one not`, r.b.tail === '01', s);
      else T.check(`${nm}: the opening dark and matte; the tail's right part dark, the left lit`, r.b.matte[1] === '1' && r.b.mats === 2 && r.b.groups.length === 2 && r.b.z[0] < -0.05 && r.b.z[1] > 0.05, s);
      T.check(`${nm}: front left struck: the windscreen and the left head lamp too`, r.d.br === '1001' && r.d.win[0] === '1', s);
      T.check(`${nm}: repaired: every lamp and pane back`, r.e.br === '0000' && r.e.win === '0000' && (r.e.kit ? r.e.tail === '00' : r.e.mats === 1 && r.e.matte === '00'), s);
    }
  }
  T.check('no page errors', !errors.length, errors.slice(0, 5).join(' | '));
} finally { await browser.close(); await srv.close(); }
T.done();
