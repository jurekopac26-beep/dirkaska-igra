// The changing day (js/vreme-urnik.js, »Changing«: first Hakone, Nordschleife, Livorno, Caracoles, Pikes Peak and Tatev): the roads are there;
// the day starts in the early sunny morning, the evening comes, the last 10 % is night, the finish is at 22.00; a road without a schedule keeps
// every other road's weather; the same at the same share of the race on every run. Every change is long and soft (Core wxWide: ~6 % of the race,
// 15 to 60 s): between two frames no number of the weather, the light or the grip jumps, in no schedule (the free roads' coming ones too) and in no
// race, not even in one of 90 s; the sky darkens before the first drops, a storm builds up before it. The rain is the race's own plan (dez, Core
// wxPlan and _wxShare): the same rain as the schedule's, at the schedule's share of the distance whatever the pace, the road wet and dry in time.
// @run 20 s
// @run with ^js/(vreme-urnik|core)\.js$|^js/tracks/(hakone|nring|livorno|caracoles|pikes|pikesg|tatev|chapman|monaco|zurich|koror|tapini|spa|mapileng)\.js$
//   node tests/vreme-urnik.test.js
'use strict';
const path = require('path');
const V = require(path.join(__dirname, '..', 'js', 'vreme-urnik.js'));
const { loadCore } = require('./lib/core.js');
const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };

const def = (id) => C.TRACKS.find(d => d.id === id), TEN = ['hakone', 'nring', 'livorno', 'caracoles', 'pikes', 'pikesg', 'tatev'];
for (const id of V.IDS) check(`proga ${id} obstaja`, !!def(id));
check('proge nad 10 km imajo svoj urnik in niso zamrznjene', TEN.every(id => V.has(def(id)) && !def(id).test && !def(id).pending && V.urnik(def(id)).length >= 4));
check('brez urnika ali zunaj seznama: vreme kot na drugih progah', !V.has(def('jezero')) && !V.has(def('vrsic')) && !V.has({ id: 'jezero', vremeUrnik: [] }) && !V.has({ id: 'spa' }) && V.has({ id: 'spa', vremeUrnik: [] }) && !V.has(null));

// the day
const d0 = V.day(0), d5 = V.day(0.5), d89 = V.day(0.899), d9 = V.day(0.9), d1 = V.day(1);
check('začetek: zgodnje sončno jutro', d0.dawn && d0.todK === 0 && !d0.night && d0.hour === 6);
check('sredina: dan', !d5.dawn && d5.todK === 0);
check('jutro preide v dan postopoma', d0.dawnK === 1 && V.day(0.08).dawnK === 0.5 && V.day(0.12).dawnK === 0 && !V.day(0.12).dawn);
check('večer pred zadnjimi 10 %', d89.todK > 0.6 && d89.todK < 0.75 && !d89.night);
check('zadnjih 10 %: noč', d9.night && d9.todK >= 0.75 && d1.todK === 1);
check('štart ob 6.00, cilj ob 22.00', d0.hour === 6 && d1.hour === 22);
let mono = true; for (let f = 0, p = -1; f <= 1; f += 0.01) { const k = V.day(f).todK; if (k < p) mono = false; p = k; }
check('sonce se premika samo naprej (todK ne pada)', mono);

// the default: sun all the way
const U0 = V.urnik({ id: 'pikes' });
check('privzeto: ves dan sonce', U0.length === 0 && V.sunShare(U0) === 1 && [0, 0.3, 0.95].every(f => V.at(U0, f).k === '' && V.at(U0, f).rain === 0));

// a schedule (as a road's def.vremeUrnik in step 4): bad pieces dropped, in order
const U = V.urnik({ vremeUrnik: [{ od: 0.5, do: 0.6, k: 'dez3' }, { od: 0.2, do: 0.3, k: 'dez1' }, { od: 0.4, do: 0.3, k: 'dez2' }, { od: 0.7, do: 0.75, k: 'megla' }, { od: 0.62, do: 0.66, k: 'nevihta' }] });
check('urnik: napačni kosi izpuščeni, po vrsti', U.length === 3 && U[0].k === 'dez1' && U[2].k === 'nevihta');
check('delež sonca', Math.abs(V.sunShare(U) - 0.76) < 1e-9, V.sunShare(U).toFixed(3));
const a = V.at(U, 0.25), b = V.at(U, 0.55), e = V.at(U, 0.19), g = V.at(U, 0.45);
check('rahel dež z mavrico', a.k === 'dez1' && a.rain === 0.3 && a.bow === 1 && a.storm === 0 && !a.dark);
check('naliv s strelami', b.k === 'dez3' && b.rain === 1 && b.storm === 1);
check('dež pride postopoma, nebo se zmrači prej', e.rain > 0 && e.rain < 0.3 && e.sky > 0.25 && V.at(U, 0.165).rain === 0 && V.at(U, 0.165).sky > 0.2, `dež ${e.rain.toFixed(3)}, nebo ${e.sky.toFixed(3)}`);
check('med kosi sonce', g.k === '' && g.rain === 0 && V.at(U, 0.37).sky === 0 && V.at(U, 0.37).dark === 0);
const p = V.at(U, 0.6), s = V.at(U, 0.64);
check('pred nevihto priprava: tema in veter', p.dark > 0.5 && p.wind > 0.5 && V.at(U, 0.53).dark < 0.01, `tema ${p.dark.toFixed(2)}, veter ${p.wind.toFixed(2)}`);
check('nevihta brez dežja', s.k === 'nevihta' && s.rain === 0 && s.storm > 0.8 && s.dark > 0.9, `strele ${s.storm.toFixed(2)}, tema ${s.dark.toFixed(2)}`);
check('vsakič enako', JSON.stringify(V.at(U, 0.553)) === JSON.stringify(V.at(V.urnik({ vremeUrnik: U }), 0.553)));

// Pikes Peak (pikes, pikesg): the afternoon storm with hail, the summit's evening snow, ~75 % sun
const PK = V.urnik(C.TRACKS.find(d => d.id === 'pikes')), PG = V.urnik(C.TRACKS.find(d => d.id === 'pikesg'));
check('Pikes Peak: popoldanska nevihta s točo, sneg zvečer, ~75 % sonca', V.at(PK, 0.46).k === 'toca' && V.at(PK, 0.88).snow > 0.9 && Math.abs(V.sunShare(PK) - 0.75) < 0.02 && JSON.stringify(PK) === JSON.stringify(PG), V.sunShare(PK).toFixed(2));

// Tatev: the afternoon storm on the climb out of the gorge (a downpour, short hail, the rain's tail with a rainbow), no snow, ~76 % sun, night at the end
const TV = V.urnik(C.TRACKS.find(d => d.id === 'tatev'));
check('Tatev: nevihta na vzponu, toča, mavrica, brez snega, ~76 % sonca, noč na koncu', V.at(TV, 0.47).k === 'nevihta' && V.at(TV, 0.56).k === 'toca' && V.at(TV, 0.65).bow > 0.9 && TV.every(p => !/^sneg/.test(p.k)) && Math.abs(V.sunShare(TV) - 0.76) < 0.02 && V.at(TV, 0.95).k === '' && V.day(0.95).night, V.sunShare(TV).toFixed(2));

// the grip under snow and hail (docs/dez-sneg.md: packed snow 22–38 % of dry; the snowy tarmac of the game 0.46)
check('oprijem: sonce in dež 1', V.grip(V.at(U, 0.5)) === 1 && V.grip(V.at(U, 0.3)) === 1);
check('oprijem: sneg globlji = manj', V.grip({ snow: 1 }) === 0.7 && V.grip({ snow: 2 }) === 0.46 && V.grip({ snow: 3 }) >= 0.22 && V.grip({ snow: 3 }) <= 0.38);
check('oprijem: toča 0,7, pride postopoma', V.grip({ hail: 1 }) === 0.7 && V.grip({ hail: 0.5 }) === 0.85);
check('oprijem: Pikes Peak zvečer na snegu', V.grip(V.at(PK, 0.88)) < 1, V.grip(V.at(PK, 0.88)));
// a snow piece comes and goes softly: the grip is a number all the way (never NaN: at()'s snow is a fraction there, its depth whole),
// falling from 1 to the depth's grip and back, for every depth
{
  let ok = true, worst = '';
  for (let d = 1; d <= 3; d++) {
    const S = V.urnik({ vremeUrnik: [{ od: 0.4, do: 0.5, k: 'sneg' + d }] }); let p = 1;
    for (let f = 0.36; f <= 0.54; f += 0.0005) {
      const w = V.at(S, f), g = V.grip(w), in1 = f < 0.43, out = f > 0.47;
      if (!Number.isFinite(g) || g > 1 || g < V.SNOW_G[d] - 1e-9 || (in1 && g > p + 1e-9) || (out && g < p - 1e-9) || w.depth !== (w.snow > 0 ? d : 0) || V.depthOf(w) !== w.depth) { ok = false; worst = `sneg${d} f ${f.toFixed(4)} g ${g}`; }
      p = g;
    }
    if (V.grip(V.at(S, 0.45)) !== V.SNOW_G[d]) { ok = false; worst = `sneg${d} v polni moči`; }
  }
  for (let f = 0.8; f <= 0.95; f += 0.0005) if (!Number.isFinite(V.grip(V.at(PK, f)))) { ok = false; worst = `Pikes f ${f.toFixed(4)}`; }
  check('oprijem: sneg pride in gre postopoma (število ves čas, nikoli NaN)', ok, worst);
}

// every schedule there is, and the free roads' coming ones (confirmed, each put in by its own road's work), with its race: the metres, a track or a road
const FREE = { chapman: [['dez2', 0.38, 0.5], ['dez1', 0.5, 0.58]], monaco: [['nevihta', 0.4, 0.46], ['dez3', 0.46, 0.56], ['dez1', 0.56, 0.64]],
  zurich: [['nevihta', 0.5, 0.56], ['dez3', 0.56, 0.63], ['toca', 0.63, 0.66], ['dez1', 0.66, 0.74]], koror: [['dez2', 0.22, 0.3], ['dez3', 0.56, 0.63], ['dez1', 0.63, 0.68]],
  tapini: [['nevihta', 0.5, 0.56], ['dez2', 0.56, 0.68], ['dez1', 0.68, 0.74]], spa: [['dez1', 0.12, 0.18], ['dez2', 0.44, 0.52], ['dez1', 0.7, 0.74]],
  mapileng: [['nevihta', 0.44, 0.5], ['dez3', 0.5, 0.6], ['dez1', 0.6, 0.68]] };
const ALL = V.IDS.map(id => {
  const d = def(id), T = new C.Track(d), len = T.open ? T.raceLen || T.len : T.len * (d.laps || 3), own = V.has(d);
  return { id, T, len, open: !!T.open, v: C.wxPace(T), U: own ? V.urnik(d) : V.urnik({ vremeUrnik: FREE[id].map(([k, od, d1]) => ({ od, do: d1, k })) }) };
});
const pace = (o) => o.v || (o.open ? 33 : 50), wide = (o) => C.wxWide(o.len, o.open, o.v);   // (the road's own usual pace by its silver medal, m/s; without medals 33 on a road, 50 on a circuit)
// how wide the changes are in a race: ~6 % of it, 15 to 60 s; a storm's build-up 8 %, at least 20 s; over a third of a very short race nothing
{
  const S = (len, open) => { const t = len / (open ? 33 : 50), R = C.wxWide(len, open); return [R.w * t, R.prep * t, R.w, R.prep]; }, a = S(33 * 500, true), b = S(33 * 100, true), c = S(33 * 1800, true), z = S(50 * 500, false), y = S(300, true);
  check('širina prehoda: 6 % dirke, 15–60 s, priprava 8 % in vsaj 20 s', Math.abs(a[0] - 30) < 0.01 && Math.abs(a[1] - 40) < 0.01 && Math.abs(b[0] - 15) < 0.01 && Math.abs(b[1] - 20) < 0.01 && Math.abs(c[0] - 60) < 0.02 && Math.abs(c[1] - 144) < 0.02 && Math.abs(z[0] - 30) < 0.01 && y[2] === 0.35 && y[3] === 0.45);
  // … and by every road's own usual time: a slow narrow road's changes take as long as a fast one's (by 33 m/s Tapini's took 32 s, Koror's 12)
  const M = ALL.filter(o => o.v), bad = M.filter(o => { const t = o.len / o.v, R = wide(o); return !(R.w * t > 14.95 && R.w * t < 60.05 && R.prep * t > 19.95) || Math.abs(t - o.T.def.medals.cs[1]) > 0.01; });
  check('širina prehoda po času srebrne medalje proge: vsak prehod 15–60 s, priprava vsaj 20 s', M.length > 0 && !bad.length, (bad.length ? bad : M).map(o => `${o.id} ${(wide(o).w * o.len / pace(o)).toFixed(1)} s`).join(', '));
}
// the rain of every road's schedule as the race's plan: points in order, the same rain as at() gives; and no number jumps between two frames (1/60 s), in
// a race of 90 s (the changes as wide as there, 15 s), in the road's usual one and in half an hour: at most 0.004 of its whole (a change of 15 s goes at
// most 0.0017 in a frame), a short fall of hail 0.005; the old changes (1.5 % of the race, the stronger piece wins) went 1 in one frame
const NUM = ['rain', 'sky', 'dark', 'wind', 'storm', 'bow', 'hail', 'snow'];
for (const o of ALL) {
  const { U, id } = o, P = V.dez(U), R0 = wide(o); let why = '', most = 0, what = '';
  P.forEach((p, i) => { if (!(p.f >= 0 && p.f <= 1) || !(p.to >= 0 && p.to <= 1) || i && (p.f <= P[i - 1].f || p.to === P[i - 1].to)) why = why || `točka ${i}: ${JSON.stringify(p)}`; });
  if (P.length && P[P.length - 1].to !== 0) why = why || 'dež se ne konča';
  for (const [sec, R] of [[90, C.wxWide(90 * (o.open ? 33 : 50), o.open)], [o.len / pace(o), R0], [1800, R0]]) {
    let p = null; const N = Math.round(sec * 60);
    for (let j = 0; j <= N; j++) {
      const f = j / N, w = V.at(U, f, R), D = V.day(f, R), c = NUM.map(q => q === 'snow' ? w.snow / 3 : w[q]).concat(D.todK, D.dawnK, V.grip(w));
      if (w.rain !== V.rainAt(P, f, R.w) || c.some(v => !(v >= 0 && v <= 1)) || w.depth && !(w.snow > 0)) why = why || `${sec.toFixed(0)} s, f ${f.toFixed(4)}: ${JSON.stringify(w)}`;
      if (p) c.forEach((v, i) => { const s = Math.abs(v - p[i]); if (s > most) { most = s; what = NUM.concat('todK', 'dawnK', 'grip')[i]; } if (s > (i === 6 ? 0.005 : 0.004)) why = why || `${sec.toFixed(0)} s, f ${f.toFixed(4)}: ${NUM.concat('todK', 'dawnK', 'grip')[i]} ${p[i].toFixed(3)} → ${v.toFixed(3)}`; });
      p = c;
    }
  }
  check(`${id}: dež kot načrt dirke, nobena vrednost ne skoči`, !why, why || `${P.length} točk, največ ${(most * 100).toFixed(2)} % na sličico (${what})`);
}
// the order: the sky is most of the way to the rain's grey before its first drops, and a piece of snow or hail, however short, comes to its whole strength
{
  let why = '';
  for (const o of ALL) {
    const R = wide(o), first = o.U.find(q => V.KINDS[q.k].rain);
    if (first) { const f0 = Math.max(0, first.od - R.w / 2), w = V.at(o.U, f0 + 1e-4, R), lv = V.KINDS[first.k].rain; if (w.rain > 0.01 || f0 - 0.75 * R.w > 0 && Math.max(w.sky, w.dark) < 0.8 * lv) why = why || `${o.id}: pred dežjem nebo ${w.sky.toFixed(2)}, tema ${w.dark.toFixed(2)}`; }
    for (const q of o.U) { const K = V.KINDS[q.k], w = V.at(o.U, (q.od + q.do) / 2, R); if (K.hail && w.hail < 0.99 || K.snow && w.snow < 0.99 * K.snow) why = why || `${o.id}: ${q.k} ${w.hail || w.snow}`; }
  }
  check('najprej se stemni, nato prve kaplje; toča in sneg do polne moči', !why, why);
}
// the snow's look, on since the user confirmed it (VIDEZ, 1. 1. 2027): switched off, the weather's numbers know nothing of the snow's own clouds; on, the sky greys with
// them before the snow and clears after it, softly in a race of 90 s too, and no other number changes
{
  const SN = ALL.filter(o => o.U.some(q => V.KINDS[q.k].snow)), on = (U, f, R) => { V.VIDEZ.mrak = true; const w = V.at(U, f, R); V.VIDEZ.mrak = false; return w; };
  let why = V.VIDEZ.tla && V.VIDEZ.mrak ? '' : 'izklopljeno';
  V.VIDEZ.mrak = false;
  for (const o of SN) for (const len of [90 * 33, o.len]) {
    const R = C.wxWide(len, o.open), N = Math.round(len / 33 * 60), q = o.U.find(q => V.KINDS[q.k].snow), m = on(o.U, (q.od + q.do) / 2, R); let p = null;
    if (m.cl < 0.99 || m.sky < 0.79) why = why || `${o.id}: sredi snega oblaki ${m.cl.toFixed(2)}, nebo ${m.sky.toFixed(2)}`;
    for (let j = 0; j <= N; j++) {
      const f = j / N, a = V.at(o.U, f, R), b = on(o.U, f, R);
      if (a.cl || b.sky < a.sky || NUM.some(k => k !== 'sky' && a[k] !== b[k])) why = why || `${o.id}, f ${f.toFixed(4)}: ${JSON.stringify(a)} ${JSON.stringify(b)}`;
      if (p && Math.max(Math.abs(b.cl - p.cl), Math.abs(b.sky - p.sky)) > 0.004) why = why || `${o.id}, f ${f.toFixed(4)}: oblaki ${p.cl.toFixed(3)} → ${b.cl.toFixed(3)}`;
      p = b;
    }
  }
  V.VIDEZ.mrak = true;
  check('oblaki snega vklopljeni: pridejo in gredo brez skoka', !why && SN.length === 3, why || SN.map(o => o.id).join(', '));
}

// in a race (Core, no driving: the player's distance set by hand): the rain by the share at any pace, the plan's times real and in order, the road
// wet after the downpour and dry again before the snow; a race's whole day over in ~4 and ~30 minutes
{
  const d = def('caracoles'), T = new C.Track(d), U = V.urnik(d), L = T.raceLen || T.len;
  const run = (sec) => {
    const r = new C.Race(T, { numAI: 1, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], phys: 'cs', seed: 3, tyres: true, rain: 0, weather: V.dez(U) });
    const W = r.wst, P = r.player, dt = 1 / 20, out = { day: W.day, med: W.med, n: W.plan.length, bad: '', ev: [], wet: 0, dry: 1 }; r.state = 'racing'; let ev = W.ev;
    for (let t = 0; t <= sec; t += dt) {
      const x = t / sec; r.time = t; P.dist = L * (x < 0.5 ? 0.8 * x : 0.4 + 1.2 * (x - 0.5)); r._weather(dt);   // (the first half slower, the second quicker: the plan follows the share, not the clock)
      const f = W.f, q = V.at(U, f, W.R).rain; if (Math.abs(r.rain - q) > 1e-6) out.bad = out.bad || `f ${f.toFixed(4)}: ${r.rain.toFixed(3)}, urnik ${q.toFixed(3)}`;
      if (W.ev !== ev) { ev = W.ev; out.ev.push(W.evK + '@' + f.toFixed(3)); }
      if (f < 0.6) out.wet = Math.max(out.wet, W.water); if (f > 0.78 && f < 0.79) out.dry = W.line;
      for (let i = 1; i < W.plan.length; i++) if (W.plan[i].at < W.plan[i - 1].at - 0.11) out.bad = out.bad || `točki ${i - 1} in ${i} ne po vrsti ob ${t.toFixed(0)} s`;
    }
    out.end = W.plan.every(p => p.end && p.at >= 0 && p.at + p.dur <= sec + 1); return out;
  };
  for (const sec of [240, 1800]) {
    const o = run(sec);
    check(`v dirki (${sec} s): dež po deležu proge, časi točk pravi in po vrsti`, o.day && o.med && o.end && !o.bad, o.bad || `${o.n} točk; ${o.ev.join(' ')}`);
    check(`v dirki (${sec} s): cesta se zmoči in do snega posuši`, o.wet > 0.35 && o.dry < 0.05, `voda do ${o.wet.toFixed(2)}, idealna linija pozneje ${o.dry.toFixed(2)}`);
  }
}

// a real race of 90 s frame by frame (Mã Pí Lèng's road, its coming schedule; the player's distance as a steady drive's): the rain, the water on the
// road and on the racing line, the overcast, the car's grip: nothing jumps, and the road is wet only once it rains
{
  const o = ALL.find(q => q.id === 'mapileng'), r = new C.Race(o.T, { numAI: 1, playerGrid: 1, laps: 1, playerModel: C.MODELS[4], phys: 'cs', seed: 3, rain: 0, weather: V.dez(o.U) });
  const W = r.wst, P = r.player, sec = 90, dt = 1 / 60, top = {}; r.state = 'racing'; let p = null, why = '', first = 0, wet = 0;
  for (let t = 0; t <= sec; t += dt) {
    r.time = t; P.dist = o.len * t / sec; r._weather(dt); const w = V.at(o.U, W.f, W.R), c = { rain: r.rain, water: W.water, line: W.line, sky: w.sky, dark: w.dark, grip: P.wet };
    if (r.rain > 0 && !first) first = W.f; if (W.water > 0.02 && !first) why = why || `cesta mokra pred dežjem (f ${W.f.toFixed(3)})`; wet = Math.max(wet, W.water);
    if (p) for (const k in c) { const s = Math.abs(c[k] - p[k]); top[k] = Math.max(top[k] || 0, s); if (s > 0.004) why = why || `f ${W.f.toFixed(3)}: ${k} ${p[k].toFixed(3)} → ${c[k].toFixed(3)}`; }
    p = c;
  }
  check('v dirki, dolgi 90 s: dež, voda, tema in oprijem brez skoka', !why && first > 0.4 && first < 0.5 && wet > 0.3 && W.R.w === wide(o).w && Math.abs(W.R.w * sec - 15) < 1, why || `dež od ${first.toFixed(2)}, voda do ${wet.toFixed(2)}, na sličico največ ${Object.entries(top).map(([k, v]) => `${k} ${(v * 100).toFixed(2)} %`).join(', ')}`);
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
