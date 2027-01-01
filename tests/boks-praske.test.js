// The side scrapes on the pit road (js/render.js xtScrape, Realistična with Core KR_PIT): the function itself, taken out of render.js, fed by the
// real core at 60 frames a second. The circuit's barrier beside the pit lane is not the lane's wall: driven through without a touch nothing is
// scraped, along a wall only the flank on it. On the circuit as ever: along the barrier the flank on it, in the middle of the road none.
//   node tests/boks-praske.test.js
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js'), { DT, seeded } = require('./lib/sim.js');
const Core = loadCore(), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'render.js'), 'utf8');
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('js/render.js: not found: ' + a); return src.slice(i, j); };
const mk = new Function('Core', 'curRace', 'dents', 'log', `let time = 0; const tierNow = 1, clamp = Core.clamp, xDent = (v, d) => dents.push(d), applyDent = xDent, udLog = (v, d) => log.push(d);
${cut('const XT_SCR = ', '\n')}\n${cut('const XT_MIN = ', '\n')}\n${cut('function hillOn(', '\n')}\n${cut('function xtZone(', '\n  }\n')}\n  }\n${cut('const atFlank = ', '\n')}\n${cut('const xtScS = ', '\n')}\n${cut('function xtReach(', '\n')}\n${cut('function xtScrape(', '\n  }\n')}\n  }\nreturn (v, c, dt) => { time += dt; xtScrape(v, c, dt); };`);
let bad = 0; const ok = (n, c, x) => { if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${x ? ' · ' + x : ''}`); };

// a car on its own beside the road's line: off = its place across, ang = its heading to the road's (deg, + to the right), at v (m/s), secs
const run = (tid, place, cv, ang, secs) => {
  Core.setTest({ cv }); const rnd = Math.random; Math.random = seeded(64);
  const T = new Core.Track(Core.TRACKS.find(d => d.id === tid)), r = new Core.Race(T, { numAI: 0, playerGrid: 1, laps: 9, playerModel: Core.MODELS.find(m => m.id === 'kolibri'), assist: 0, seed: 9, difficulty: 1, damage: 2, phys: 'cs' });
  r.start(); const c = r.player, P = T.def.pit, sM = T.startS + (P[1] + P[2]) / 2, i = Math.round((((sM % T.len) + T.len) % T.len) / T.ds) % T.N, pz = T.pitAt(i * T.ds), d = place(T, i, pz, c.m.wid / 2), h = T.hd[i] + ang * Math.PI / 180, v = 14;
  c.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); c.locked = false; c.vx = Math.cos(h) * v; c.vz = Math.sin(h) * v; c.gear = 2; c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.inPit = Math.abs(d) > pz.wall && d * pz.sd > 0;
  const view = { xOn: true }, dents = [], log = [], frame = mk(Core, r, dents, log); let hits = 0, pit = 0, L = 0, R = 0; const n = Math.round(secs / DT / 2);
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < 2; j++) { c.inSteer = c.inThr = c.inBrk = c.inHand = 0; r.step(DT); }
    if (c.fxWall > 0) { hits++; const lz = -(c.wallX - c.x) * Math.sin(c.h) + (c.wallZ - c.z) * Math.cos(c.h); if (lz < 0) L++; else R++; }
    if (c.inPit) pit++;
    frame(view, c, 2 * DT); c.fxWall = c.fxCar = 0;
  }
  Math.random = rnd; Core.setTest(null);
  if (log.length !== dents.length || log.some((d, k) => d !== dents[k])) ok(`${tid}: every dent of a scrape kept for the garage too (udLog)`, false, `${log.length} of ${dents.length}`);
  return { a: view.xtSc.a, dents, hits, L, R, pit: pit / n };
};
const txt = (o) => `touches ${o.hits} (left ${o.L}, right ${o.R}), scrapes ${o.a.map(x => x.toFixed(3)).join(' / ')}, dents ${o.dents.length}`;
const only = (o, k) => o.hits > 0 && (k ? o.L : o.R) === 0 && o.a[k] > 0 && o.a[1 - k] === 0 && o.dents.length > 0 && o.dents.every(d => (d.lz > 0 ? 1 : 0) === k);
const lane = (T, i, pz) => pz.o * pz.sd;

for (const tid of ['spa', 'bathurst']) {
  const s = run(tid, lane, 6, 0, 1);
  ok(`${tid}: through the pits without a touch: no scrape on either side, no dent`, s.pit === 1 && s.hits === 0 && s.a[0] === 0 && s.a[1] === 0 && !s.dents.length, txt(s));
  for (const k of [0, 1]) { const o = run(tid, lane, 6, k ? 12 : -12, 1.6); ok(`${tid}: along the ${k ? 'right' : 'left'} side of the pit road: only the ${k ? 'right' : 'left'} flank scraped and dented`, o.pit === 1 && only(o, k), txt(o)); }
  const old = run(tid, lane, 1, 12, 1.6); ok(`${tid}: the pit road outside Realistična: none, as ever`, old.pit === 1 && old.a[0] === 0 && old.a[1] === 0 && !old.dents.length, txt(old));
  const m = run(tid, () => 0, 6, 0, 0.5); ok(`${tid}: the middle of the circuit: none`, m.pit === 0 && m.hits === 0 && m.a[0] === 0 && m.a[1] === 0, txt(m));
}
// the circuit's own barrier: the same rule as before (Spa, the side away from the pits)
{ const b = (T, i, pz, hw) => { const q = T.query(T.px[i], T.pz[i], i); return -pz.sd * ((pz.sd > 0 ? q.bl : q.br) - hw - 0.4); }, T = new Core.Track(Core.TRACKS.find(d => d.id === 'spa')), k = T.def.pit && T.pitAt(T.startS + (T.def.pit[1] + T.def.pit[2]) / 2).sd > 0 ? 0 : 1;
  const o = run('spa', b, 6, k ? 3 : -3, 1); ok(`spa: along the circuit's barrier: only the ${k ? 'right' : 'left'} flank`, o.pit === 0 && only(o, k), txt(o)); }
if (bad) { console.log(`\n${bad} failed`); process.exit(1); }
console.log('\nall ok');
