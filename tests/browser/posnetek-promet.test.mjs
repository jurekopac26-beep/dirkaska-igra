// The replay is the race as it was driven: every car, and on a road with traffic every vehicle, tram and person on foot near the race's cars, is in
// the replay where it was in the drive at the same moment, turned and leaning the same way, with the same brake lights and indicators (the
// samples are 20 a second: between two of them within a few centimetres). After the replay the race and its traffic are exactly as it left them.
//   node tests/browser/posnetek-promet.test.mjs
import { serve, launch, openGame, checker } from './lib.mjs';

const T = checker('the replay moves every car as the drive did');
const srv = await serve();
const browser = await launch();
// what is drawn moving: the race's cars, and the traffic within 300 m of one of them (the recording keeps 400 m, the renderer draws 250 m)
const SNAP = `(() => { const r = window.__game.race, f = r.tf, near = (o) => r.cars.some(c => Math.hypot(c.x - o.x, c.z - o.z) < 300);
  return { t: r.time, cars: r.cars.map(c => ({ x: c.x, y: c.y, z: c.z, h: c.h, vl: c.vl, delta: c.delta, w: c.w, axF: c.axF, beta: c.beta, nvR: c.nvR || 0, nvP: c.nvP || 0, slope: c.gradeNow, dy: c.roadY - c.y, gear: c.gear, brk: c.inBrk > 0.08 && c.vl > 0.5 ? 1 : 0 })),
    veh: f ? f.veh.map((v, k) => ({ k, off: !!v.off || !!v.tram || !near(v), no: !!v.off && !v.tram, x: v.x, y: v.y, z: v.z, h: v.h, v: v.v, lean: v.lean, st: v.st, brake: !!v.brake, ind: v.ind, dmg: v.dmg || 0, car: !!v.car })) : [],
    ped: f ? f.ped.filter(p => !p.off).map(p => ({ k: p.id, far: !near(p), x: p.x, y: p.y, z: p.z, h: p.h, st: p.st, dog: p.dog ? p.dog.x : 0 })) : [],
    trams: f && f.trams ? f.trams.trams.map(t => ({ on: t.on, S: t.on ? t.S.map(s => [s.x, s.z, s.h]) : [] })) : [], gates: f && f.trams ? f.trams.gates.map(g => g.o) : [] }; })()`;
// everything the replay may touch, to the last bit
const ALL = `(() => { const r = window.__game.race, f = r.tf, pick = (o) => { const q = {}; for (const k of Object.keys(o).sort()) { const v = o[k]; if (v === null || typeof v !== 'object') q[k] = typeof v === 'number' && !isFinite(v) ? String(v) : v; else if (ArrayBuffer.isView(v) || Array.isArray(v) && typeof v[0] === 'number') q[k] = Array.from(v); } return q; };
  return JSON.parse(JSON.stringify({ time: r.time, cars: r.cars.map(c => ({ c: pick(c), q: c.q && pick(c.q), hl: c.hl && pick(c.hl) })), t: f && f.t, veh: f ? f.veh.map(v => ({ v: pick(v), car: v.car ? pick(v.car) : null, rider: !!v.rider })) : [],
    ped: f ? f.ped.map(p => ({ p: pick(p), dog: p.dog && pick(p.dog) })) : [], pm: f ? f.pmCars.length : 0, trams: f && f.trams ? f.trams.trams.map(t => ({ t: pick(t), S: t.S.map(pick) })) : [], gates: f && f.trams ? f.trams.gates.map(pick) : [] })); })()`;
const turn = (a, b) => { const d = Math.abs(a - b) % (2 * Math.PI); return Math.min(d, 2 * Math.PI - d); };
// the farthest any of them is from its place, the largest turn, and which are missing (lost), there though the drive had none there (extra) or with other lights
function compare(D, R) {
  const o = { pedOff: 0, cars: 0, carTurn: 0, lean: 0, veh: 0, vehTurn: 0, ped: 0, tram: 0, gate: 0, nVeh: 0, nPed: 0, nTram: 0, lost: 0, extra: 0, lights: 0, flick: 0, num: 0, did: 0, w: [], ax: [], worst: '' };
  const up = (k, v, w) => { if (v > o[k]) { o[k] = v; if (k === 'veh' || k === 'cars' || k === 'ped') o.worst = k + ' ' + w; } };
  D.cars.forEach((c, k) => { const r = R.cars[k]; up('cars', Math.hypot(c.x - r.x, c.y - r.y, c.z - r.z), k); up('carTurn', turn(c.h, r.h), k); o.num += [r.w, r.axF, r.beta, r.nvR, r.nvP, r.slope, r.dy].every(Number.isFinite) ? 0 : 1; up('lean', Math.max(Math.abs(c.nvR - r.nvR), Math.abs(c.nvP - r.nvP), Math.abs(c.slope - r.slope), Math.abs(c.dy - r.dy)), k); o.w.push(Math.abs(c.w - r.w)); o.ax.push(Math.abs(c.axF - r.axF)); o.did = Math.max(o.did, Math.abs(c.w)); if (c.flick) o.flick++; else if (c.brk !== r.brk) o.lights++; });
  D.veh.forEach((v, k) => { const r = R.veh[k]; if (v.off) { if (!r.off && (v.no || Math.hypot(v.x - r.x, v.z - r.z) > 0.1)) o.extra++; return; } o.nVeh++; if (r.off) { o.lost++; return; } up('veh', Math.hypot(v.x - r.x, v.y - r.y, v.z - r.z), k); up('vehTurn', turn(v.h, r.h), k); if (v.flick) o.flick++; else if (v.brake !== r.brake || v.ind !== r.ind || (v.st > 0) !== (r.st > 0) || Math.abs(v.dmg - r.dmg) > 1e-6) o.lights++; });
  const P = new Map(R.ped.filter(p => !p.far).map(p => [p.k, p])), Q = new Map(D.ped.map(p => [p.k, p])); for (const p of P.values()) { const d = Q.get(p.k); if (!d || d.far && Math.hypot(p.x - d.x, p.z - d.z) > 0.5) o.extra++; }
  for (const p of D.ped) { if (p.far) continue; const r = P.get(p.k); o.nPed++; if (!r) { o.lost++; continue; } const e = Math.hypot(p.x - r.x, p.z - r.z); up('ped', e, p.k); if (e > 0.1) o.pedOff++; }
  D.trams.forEach((t, k) => { const r = R.trams[k]; if (t.on !== r.on) { o.lost++; return; } if (t.on) o.nTram++; t.S.forEach((s, j) => up('tram', Math.hypot(s[0] - r.S[j][0], s[1] - r.S[j][1]), k)); });
  D.gates.forEach((g, k) => up('gate', Math.abs(g - R.gates[k]), k));
  return o;
}
const moved = (a, b) => a.veh.filter((v, k) => !v.off && !b.veh[k].off && Math.hypot(v.x - b.veh[k].x, v.z - b.veh[k].z) > 2).length;
const firstDiff = (a, b, p = '') => { if (a === b) return ''; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = firstDiff(a[k], b[k], p + '.' + k); if (d) return d; } return ''; } return `${p}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`; };

// The same race every time (the test mode, ?seme=): with the race's seed left to chance and the start left to the clock the traffic near the
// cars was another on every run, 37 to 79 vehicles compared, and the check that there are more than 50 failed on about one run in three
// (docs/nestabilni-testi.md, cause 4). every: a picture each so many seconds of the drive
const SEME = 1836;
async function run(mode, name, sec, sets, ID = 'zurich', cap = 0, every = 5) {
  const foot = ID !== 'zurich';
  const { page, errors } = await openGame(browser, srv.base + `/index.html?proga=${ID}&nacin=${mode}&t=1&seme=${SEME}`, { quality: 'low', shadows: 0, camera: 'chase', track: ID, hlv: 0, ...sets }, { width: 480, height: 270 });
  const frames = (n) => page.evaluate((n) => new Promise(res => { let k = 0; const f = () => ++k >= n ? res() : requestAnimationFrame(f); requestAnimationFrame(f); }), n);
  // (driven by the game itself to 1 s after the start, step by step, and paused there: no step of it by the clock; four pages load at once: on a
  // processor four times slower, two such tests at a time, that took over 240 s)
  await page.waitForFunction(() => window.__game && window.__game.quick && window.__game.quick.done, null, { timeout: 600000 });
  const st = await page.evaluate(() => { const g = window.__game; return { track: g.race && g.race.track.def.id, phase: g.phase, t: g.race && +g.race.time.toFixed(4), repro: g.repro, traffic: !!(g.race && g.race.tf) }; });
  T.check(`${name}: the repeatable race, paused 1 s after the start`, st.track === ID && st.phase === 'racing' && st.t >= 1 && st.t < 1.02 && !!st.repro && st.repro.on && st.repro.seed === SEME && st.traffic === (mode === 'traffic'), JSON.stringify(st));
  if (cap) await page.evaluate((v) => { window.__game.recCap = v; }, cap);
  // (the drive, on autopilot, on the pause: only these steps move it; pictures at moments between two samples)
  const D = await page.evaluate(`(() => { const g = window.__game, out = []; g.pause(); for (let k = 0; k < 40 && g.phase !== 'racing'; k++) g.sim(0.5, true);
    for (let k = 0; k < ${sec}; k++) { g.sim(1 + (k % 7) / 120, true); const P = g.race.player; if (P.stuckT > 3 || P.wrongT > 3) g.race.rescue(P); if (k % ${every} === ${every} - 2) {
      // (the lights that change within 50 ms of the picture, a sample's length: left out of the comparison of the lights)
      const lit = () => [...g.race.cars.map(c => c.inBrk > 0.08 && c.vl > 0.5 ? 1 : 0), ...(g.race.tf ? g.race.tf.veh.map(v => [!!v.brake, v.ind, v.st > 0, v.dmg || 0].join()) : [])], L = [];
      for (let j = 0; j < 7; j++) { L.push(lit()); g.sim(1 / 120, true); } const d = ${SNAP}; for (let j = 0; j < 7; j++) { L.push(lit()); g.sim(1 / 120, true); } L.push(lit());
      const ch = L[0].map((x, i) => L.some(l => l[i] !== x)); d.cars.forEach((c, i) => { c.flick = ch[i]; }); d.veh.forEach((v, i) => { v.flick = ch[d.cars.length + i]; }); out.push(d); } } g.sim(0.4, true); return out; })()`);
  const was = await page.evaluate(ALL), mem = await page.evaluate(() => window.__game.recMem);
  await page.evaluate(() => { window.__game.onAction('rp-here'); });
  const on = await page.evaluate(() => { const g = window.__game; if (g.replay && g.replay.play) g.onAction('rp-play'); return !!g.replay; });
  T.check(`${name}: the replay so far is on`, on);
  const R = []; for (const d of D) { await page.evaluate((t) => window.__game.rpSeek(t), d.t); await frames(2); R.push(await page.evaluate(SNAP)); }
  const C = D.map((d, k) => compare(d, R[k])), M = (k) => Math.max(...C.map(c => c[k])), S = (k) => C.reduce((a, c) => a + c[k], 0), txt = (o) => JSON.stringify(o, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v);
  T.check(`${name}: every car of the race (${D[0].cars.length}) where the drive had it at ${D.length} moments, within 5 cm and half a degree`, D.length > 5 && M('cars') < 0.05 && M('carTurn') < 0.01, txt({ m: M('cars'), rad: M('carTurn'), worst: C.map(c => c.worst) }));
  // (how it turns and brakes changes in one step of the physics: most of the cars within a little, not every one)
  const med = (k) => { const a = C.flatMap(c => c[k]).sort((x, y) => x - y); return a[Math.floor(a.length * 0.9)]; };
  if (cap) T.check(`${name}: the recording no larger than its limit, the cars' lean at fewer samples and still there`, mem.bytes + mem.extra <= cap && mem.xs > 1 && mem.xs < 16 && mem.ext === mem.frames && M('lean') < 0.15 && !S('num'), txt({ ...mem, lean: M('lean') }));
  else T.check(`${name}: the road's slope under them as in the drive, and what makes them lean (how they turn and brake: nine of ten)`, !S('num') && M('did') > 0.2 && M('lean') < 0.03 && med('w') < 0.1 && med('ax') < 1.5, txt({ lean: M('lean'), turn: med('w'), brake: med('ax'), didTurn: M('did'), notNumbers: S('num') }));
  if (mode === 'traffic') {
    T.check(`${name}: the road's traffic drives in the drive (or this test says nothing)`, D.some((d, k) => k && moved(D[k - 1], d) > 3) && (!foot || S('nPed') > 20), txt({ veh: S('nVeh'), ped: S('nPed'), trams: S('nTram') }));
    T.check(`${name}: and in the replay too, not standing where the race ended`, R.some((d, k) => k && moved(R[k - 1], d) > 3), txt({ moved: R.map((d, k) => k ? moved(R[k - 1], d) : 0) }));
    T.check(`${name}: every vehicle where the drive had it, within 10 cm and a degree, none missing and none too many`, S('nVeh') > 50 && M('veh') < 0.1 && M('vehTurn') < 0.02 && !S('lost') && !S('extra'), txt({ n: S('nVeh'), m: M('veh'), rad: M('vehTurn'), lost: S('lost'), extra: S('extra'), worst: C.map(c => c.worst) }));
    // (someone back at the edge of the road is put on their line in one step of the game, up to some 30 cm: between two samples not to be told; 2 in 23,000)
    T.check(`${name}: the people on foot within 10 cm (at most one in fifty within 50 cm), the trams and their gates within 5 cm`, S('pedOff') <= S('nPed') / 50 && M('ped') < 0.5 && M('tram') < 0.05 && M('gate') < 0.05, txt({ ped: M('ped'), tram: M('tram'), gate: M('gate') }));
  }
  T.check(`${name}: the brake lights, the indicators and the damage the same (but those that change within 50 ms of the picture, at most one in four)`, !S('lights') && S('flick') <= (S('nVeh') + D.length * D[0].cars.length) / 4, txt({ other: S('lights'), changing: S('flick') }));
  const mb5 = !mem ? Infinity : (mem.bytes + mem.extra) / mem.frames * 6000 / 1048576;
  T.check(`${name}: five minutes of it take less than 25 MB`, mb5 < 25, txt({ ...mem, mb5 }));
  await page.evaluate(() => window.__game.onAction('rp-race'));
  const d = firstDiff(was, await page.evaluate(ALL));
  T.check(`${name}: back in the race everything is exactly as it left it`, !d, d);
  T.check(`${name}: no errors`, !errors.length, errors.slice(0, 3).join(' | '));
  await page.close();
}
try {
  await Promise.all([run('traffic', 'in the traffic', 60, {}, 'zurich', 0, 3), run('race', '22 cars', 40, { rivals: 21 }), run('race', '22 cars at the limit of the memory', 40, { rivals: 21 }, 'zurich', 8e5), run('traffic', 'a road with people on foot', 45, {}, 'vrsic', 0, 3)]);
} catch (e) { T.check('the test ran', false, String(e && e.message || e).slice(0, 400)); } finally { await browser.close(); await srv.close(); }
T.done();
