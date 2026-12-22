// Envalira, Andora: the ice circuit under the Port d'Envalira (0.73 km, ~2,370 m; docs/proge/envalira.md, data tools/envalira/).
// The layout at its real length (the user's exception from 1-5 km), on ice (def.ice: the Ice category in the menu, the grip of ice in every
// season and weather, docs/dez-sneg.md); its corners by plain descriptions in their order round the lap; nearly flat; the buildings by it;
// a whole AI race to the finish on the ice, much slower than the same lap on dry tarmac, and the rain not counting on it; the banks of ploughed snow.
//   node tests/envalira.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'envalira'), T = new C.Track(def);
const dS = (s) => { let d = s - T.startS; d = ((d % T.len) + T.len) % T.len; return d; };   // metres after the start line
const near = (x, z) => { const i = T.nearestIdx(x, z); return { i, d: dS(i * T.ds), off: Math.hypot(T.px[i] - x, T.pz[i] - z) }; };

// 1. the track: its name (a place and its country), a closed circuit of 8 laps, 0.73 km within 3 % (realKm 0.73), on ice, not a test track
check('track: "Envalira, Andora" (English "Envalira, Andorra"), a closed circuit, 8 laps, 0.73 km within 3 % (realKm 0.73), on ice (def.ice), not a test track',
  def.name === 'Envalira, Andora' && def.en.name === 'Envalira, Andorra' && !T.open && def.laps === 8 && Math.abs(T.len / 730 - 1) < 0.03 && def.realKm === 0.73 && def.ice === true && !def.test && !def.pending,
  `${T.len.toFixed(1)} m (${((T.len / 730 - 1) * 100).toFixed(1)} %)`);
// 2. the corners by plain descriptions (no names of the centre, its people or races), in their order round the lap, each on the road
{
  const order = ['Prva lasnica', 'Levi lok', 'S-zavoji', 'Druga lasnica', 'Ciljna ravnina'];
  const cs = def.names.filter(Array.isArray), at = cs.map(([nm, x, z]) => { const q = near(x, z); return { nm, d: q.d, off: q.off }; });
  check('corners: the 5 named places in their order round the lap (the first hairpin ... the finish straight), each on the road, the commentator\'s lines for each',
    at.map(c => c.nm).join('|') === order.join('|') && at.every((c, k) => c.off < 6 && (k === 0 || c.d > at[k - 1].d)) && cs.every(c => Array.isArray(c[3]) && c[3].length >= 2),
    at.map(c => `${c.nm} ${Math.round(c.d)} m`).join(', '));
  // what is by the ring within 60 m (OSM): the car park, the pistes, the pass road below, said by the commentator only (not on the HUD)
  const by = ['Parkirišče', 'Smučišče', 'Prelaška cesta'], said = T.names.filter(q => !q.hud);
  check('by the ring: the car park, the pistes and the pass road, said only (hud false), each with its lines, the whole list in order round the lap',
    said.map(q => q.n).join('|') === by.join('|') && said.every(q => q.say && q.say.length >= 2) && T.names.every((q, k, a) => k === 0 || q.d >= a[k - 1].d) && T.names.length === 8,
    T.names.map(q => `${q.n} ${Math.round(q.d)} m`).join(', '));
  // the commentator's own welcome and start (game.js ownLine): the generic keys' placeholders only, the pass named
  const ph = (t) => (t.match(/\{\w+\}/g) || []).every(p => ['{track}', '{laps}', '{cars}', '{grid}'].includes(p));
  check('commentator: its own intro, go, introTT and goTT (2+ lines each, only {track} {laps} {cars} {grid}), the pass in the welcome',
    ['intro', 'go', 'introTT', 'goTT'].every(k => (def.comm[k] || []).length >= 2 && def.comm[k].every(ph)) && def.comm.intro.some(t => /pass/.test(t)));
  check('animals: the fox and the chamois (the isard of the Pyrenees)', def.zivali.a.includes('fox') && def.zivali.a.includes('chamois'));
  check('track: the corners\' apexes (def.turns) each on the road, in their order round the lap',
    def.turns.length >= 4 && def.turns.map(([x, z]) => near(x, z)).every((q, k, a) => q.off < 6 && (k === 0 || q.d > a[k - 1].d)), `${def.turns.length} apexes`);
}
// 3. the heights: nearly flat (under 15 m from the lowest to the highest, at about 2,370 m), the steepest grade under 8 %
{
  let lo = 1e9, hi = -1e9, g = 0; for (let i = 0; i < T.N; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); g = Math.max(g, Math.abs(T.grade[i])); }
  check('heights: under 15 m from the lowest to the highest, the steepest grade under 8 %', hi - lo < 15 && g < 0.08, `${(hi - lo).toFixed(1)} m, steepest ${(g * 100).toFixed(1)} %`);
}
// 4. the scenery data: terrain and land cover round the track, the buildings by it (OSM); no pits, no grandstands
check('scenery: terrain and land cover round the track, 4 or more buildings (OSM), no pits and no grandstands',
  !!def.dem && !!def.lc && (def.sk.bld || []).length / 6 >= 4 && !def.pit && !(def.stands || []).length, `${(def.sk.bld || []).length / 6} buildings`);

// 5. a whole race: 8 AI and the player on the autopilot, 2 laps, everyone to the finish without a rescue
const race = (rain, ice) => {
  const orig = Math.random; Math.random = seeded(3);
  const d = ice ? def : Object.assign({}, def, { ice: false }), TT = ice ? T : new C.Track(d);
  try {
    const r = new C.Race(TT, { numAI: 8, playerGrid: 8, laps: 2, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, rain });
    r.start(); const P = r.player; let t = 0, k = 0, resc = 0;
    while (t < 420 && r.cars.some(c => !c.finished)) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishTime - b.finishTime);
    return { fin: fin.length, cars: r.cars.length, win: fin[0] && fin[0].finishTime, resc, gk: r.cold.gk };
  } finally { Math.random = orig; }
};
{
  const ice = race(0, true), dry = race(0, false), wet = race(1, true);
  check('grip on ice: x0.2 of dry tarmac (within the 11-23 % of docs/dez-sneg.md) in every weather; on the same layout without ice none', ice.gk === 0.2 && ice.gk >= 0.11 && ice.gk <= 0.23 && wet.gk === 0.2 && dry.gk === 1, `ice ${ice.gk}, rain on ice ${wet.gk}, dry tarmac ${dry.gk}`);
  check('race on ice: 9 cars, 2 laps, all to the finish, no rescue', ice.fin === 9 && ice.cars === 9 && !ice.resc, `${ice.fin}/${ice.cars}, winner ${ice.win && ice.win.toFixed(2)} s, ${ice.resc} rescues`);
  check('race on ice: the winner at least 30 % slower than on the same layout in the dry', ice.win / dry.win > 1.3, `ice ${ice.win && ice.win.toFixed(2)} s, dry tarmac ${dry.win && dry.win.toFixed(2)} s (${((ice.win / dry.win - 1) * 100).toFixed(0)} % slower)`);
  check('race on ice in the rain: all to the finish, no rescue, within 5 % of the dry ice (the rain does not count on ice)', wet.fin === 9 && !wet.resc && Math.abs(wet.win / ice.win - 1) < 0.05, `${wet.win && wet.win.toFixed(2)} s (${((wet.win / ice.win - 1) * 100).toFixed(1)} %)`);
}

// 6. the banks of ploughed snow (js/world-envalira-okolica.js), built here without a browser on a stand-in for the scenery's chunks: a mound
//    on both sides all round, no broken number, off the ice, the crest at the height docs/proge/envalira.md gives, the page loads the module
{
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), World = { api: { rng: C.rng }, ext: {} };
  new Function('World', read('js/world-envalira-okolica.js'))(World);
  let quads = 0, broken = 0, ice = 1e9, lo = 1e9, hi = -1e9;
  const g = { quadON(...a) { quads++;
    if (!a.flat().every(Number.isFinite)) broken++;
    if (quads % 5 === 1) { const [x, , z] = a[0], q = near(x, z); ice = Math.min(ice, q.off - T.wAt(q.i)); }   // (the toe on the ice side)
    if (quads % 5 === 4) { const [x, y, z] = a[0], h = y - T.hy[near(x, z).i]; lo = Math.min(lo, h); hi = Math.max(hi, h); } } };   // (the crest)
  const st = World.ext.envaliraOkolica({ scen: { get: () => g }, excluded: () => false, gy: (x, z) => T.hy[near(x, z).i], ringD: (x, z) => near(x, z).off, T });
  check('banks: a mound of snow on both sides all round, whole numbers, its toe over 1 m off the ice, the crest 1.1-1.7 m high, loaded by index.html after js/world-envalira.js',
    st.mound === 2 * T.N && quads === 10 * T.N && !broken && ice > 1 && lo > 1.05 && hi < 1.8 && /js\/world-envalira\.js"[\s\S]*js\/world-envalira-okolica\.js"/.test(read('index.html')),
    `${st.mound} pieces, toe ${ice.toFixed(2)} m off the ice, crest ${lo.toFixed(2)}-${hi.toFixed(2)} m, ${broken} broken`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exit(bad ? 1 : 0);
