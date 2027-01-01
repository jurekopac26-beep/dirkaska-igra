// The birds over a track. A circuit (World.noAnimals: the menu's group circuit, not the frozen ones) has none, as it has no animals (the
// user's choice of 4. 12. 2026): Biķernieki, Buriram, Nürburg and Aguascalientes fly none through the game's own frames; a road (Ujarrás)
// and a frozen track (Jezero, Toskana) fly theirs. The kind of bird by the track's country (the def's ptice in the track's file,
// BIRD_KIND in js/render.js; the sources in docs/ptice.md): the black vulture's circling over Ujarrás (a few on flat wings round a slow
// middle, black, white by the wingtips); the common crane's wedge (a V with the lead at its point, every bird beating) is written for Nürburg
// and Kågeröd, circuits, so the game does not fly it: its form is checked through the test's own steps (birdsInfo().step). A track without
// a kind and a frozen one keep the plain flock; a frozen one's birds are the old three triangles in one colour (9 vertices), the others' 22
// (66 vertices); all in the one draw call, within the 16 birds.
//   node tests/browser/ptice.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const WANT = { nring: 'wedge', aguascalientes: 'soar', bikernieki: null, buriram: null, ujarras: 'soar', toskana: null, jezero: null };
const OLD = ['jezero', 'toskana'];   // (frozen, test or pending: the birds as they were)
const CIRC = ['nring', 'aguascalientes', 'bikernieki', 'buriram'];   // (circuits: no birds)
const T = checker('the kind of bird by the country');
const srv = await serve();
const browser = await launch();
try {
  const { page, errors } = await openGame(browser, srv.base + '/index.html', { quality: 'normal', detail: 'high', shadows: 1, camera: 'chase' }, { width: 640, height: 360 }, { seed: 7 });
  for (const id of Object.keys(WANT)) {
    await page.goto(srv.base + '/index.html?proga=' + id + '&t=0.5', { timeout: 300000 });
    await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 300000 });
    const r = await page.evaluate(async () => {
      const g = window.__game, P = g.race.player; g.pause();
      // the game's own frames, 13 s of the birds' time (a flock's first wait is 2-10 s): the most birds drawn in any of them
      let most = 0; for (let k = 0; k < 130; k++) { Render.frame(0.1, 1, P, 'chase', {}); most = Math.max(most, Render.birdsInfo().drawn); }
      const B = Render.birdsInfo(), c = Render.camera.position; let i = 0;
      const fresh = () => Render.birdsInfo().flocks.findIndex(f => f.on && f.dur < 0.15);   // (a flock that has just come: it stays for the next seconds)
      let at = -1; while ((at = fresh()) < 0 && i++ < 4000) B.step(0.1, c.x, c.z);
      if (at < 0) return { kind: B.kind, off: B.off, shown: B.shown, most, circuit: World.noAnimals(g.race.track.def), none: true };
      const a = Render.birdsInfo().flocks[at];
      for (let k = 0; k < 50; k++) B.step(0.1, c.x, c.z);
      const I = Render.birdsInfo(), b = I.flocks[at];
      const tips = []; for (let v = 0; v < I.drawn; v++) tips.push(I.col(v * 3).reduce((s, x) => s + x, 0) / 3);
      return { kind: B.kind, old: B.old, off: B.off, shown: B.shown, most, circuit: World.noAnimals(g.race.track.def), n: a.m.length, total: I.flocks.reduce((s, f) => s + (f.on ? f.m.length : 0), 0), drawn: I.drawn, m0: a.m, m1: b.m, moved: Math.hypot(b.x - a.x, b.z - a.z), dark: Math.min(...tips), light: Math.max(...tips) };
    });
    const want = WANT[id];
    const circ = CIRC.includes(id), old = OLD.includes(id), per = old ? 9 : 66;
    T.check(`${id}: the kind is ${want}`, r.kind === want, JSON.stringify(r.kind));
    T.check(`${id}: ${circ ? 'a circuit' : 'not a circuit'}`, r.circuit === circ, String(r.circuit));
    if (circ) T.check(`${id}: no birds over a circuit (off, the mesh hidden, none drawn in the game's frames)`, r.off === true && r.shown === false && r.most === 0, JSON.stringify({ off: r.off, shown: r.shown, most: r.most }));
    else T.check(`${id}: the birds fly (a flock drawn in the game's frames)`, r.off === false && r.shown === true && r.most >= 3 * per, JSON.stringify({ off: r.off, shown: r.shown, most: r.most }));
    if (r.none) { T.check(`${id}: a flock comes`, false); continue; }
    T.check(`${id}: all the birds in the air within the 16, drawn in the one mesh`, r.total <= 16 && r.drawn === r.total * per, `${r.total} birds, ${r.drawn} vertices`);
    T.check(`${id}: ${old ? 'the old birds of a frozen track, all in the one colour' : 'the new birds, in shades'}`, r.old === old && (r.dark === r.light) === old, JSON.stringify({ old: r.old, dark: r.dark, light: r.light }));
    if (want === 'wedge') {
      const lead = r.m0[0], rest = r.m0.slice(1), L = rest.filter(m => m.sd < 0).length, R = rest.filter(m => m.sd > 0).length;
      T.check(`${id}: a wedge of 9-16, the lead at its point, the two arms as long but for one`, r.n >= 9 && r.n <= 16 && lead.fw === 0 && lead.sd === 0 && rest.every(m => m.fw < -1) && Math.abs(L - R) <= 1, `${r.n}: ${L} left, ${R} right`);
      T.check(`${id}: each bird further back is further out (a V)`, rest.every(m => Math.abs(Math.abs(m.sd) / -m.fw - 0.75) < 0.2), JSON.stringify(rest.map(m => [+m.fw.toFixed(1), +m.sd.toFixed(1)])));
      T.check(`${id}: every bird beats all the way (none glides)`, r.m1.every(m => m.fl > 0));
    } else if (want === 'soar') {
      T.check(`${id}: 3-7 birds, each on its own circle (7-19 m), all turning the same way`, r.n >= 3 && r.n <= 7 && r.m0.every(m => m.r >= 7 && m.r <= 19 && m.dir === r.m0[0].dir), JSON.stringify(r.m0.map(m => +m.r.toFixed(1))));
      T.check(`${id}: they go round (the angle moves), the thermal drifts slowly (under 4 m/s)`, r.m1.every((m, k) => Math.abs(m.a - r.m0[k].a) > 0.5) && r.moved / 5 < 4, `${(r.moved / 5).toFixed(1)} m/s`);
      T.check(`${id}: black with white by the wingtips`, r.dark < 0.1 && r.light > 0.8, `${r.dark.toFixed(2)} ${r.light.toFixed(2)}`);
    } else T.check(`${id}: the plain flock of 4-7`, r.n >= 4 && r.n <= 7 && r.m0.every(m => m.r === undefined), String(r.n));
  }
  T.check('no errors on the page', !errors.length, errors.join(' | '));
} finally { await browser.close(); srv.close(); }
T.done();
