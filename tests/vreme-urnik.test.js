// The changing day (js/vreme-urnik.js, »Changing«: first Hakone, Nordschleife, Livorno, Caracoles, Pikes Peak and Tatev): the roads are there;
// the day starts in the early sunny morning, the evening comes, the last 10 % is night, the finish is at 22.00; a road without a schedule keeps
// every other road's weather; a schedule's piece comes and goes over a short ramp, the same at the same share of the race on every run; a
// storm's build-up comes first. The rain is the race's own plan (dez, Core wxPlan and _wxShare): the same rain as the schedule's, no point over
// another, no jump of the rain or the grip, and in a race it comes at the schedule's share of the distance whatever the pace.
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
check('rahel dež z mavrico', a.k === 'dez1' && a.rain === 0.3 && a.bow === 1 && a.storm === 0);
check('naliv s strelami', b.k === 'dez3' && b.rain === 1 && b.storm === 1);
check('dež pride postopoma', e.rain > 0 && e.rain < 0.3, e.rain.toFixed(3));
check('med kosi sonce', g.k === '' && g.rain === 0);
const p = V.at(U, 0.61), s = V.at(U, 0.64);
check('pred nevihto priprava', p.prep > 0 && p.prep <= 1, p.prep.toFixed(2));
check('nevihta brez dežja', s.k === 'nevihta' && s.rain === 0 && s.storm === 1);
check('vsakič enako', JSON.stringify(V.at(U, 0.553)) === JSON.stringify(V.at(V.urnik({ vremeUrnik: U }), 0.553)));

// Pikes Peak (pikes, pikesg): the afternoon storm with hail, the summit's evening snow, ~75 % sun
const PK = V.urnik(C.TRACKS.find(d => d.id === 'pikes')), PG = V.urnik(C.TRACKS.find(d => d.id === 'pikesg'));
check('Pikes Peak: popoldanska nevihta s točo, sneg zvečer, ~75 % sonca', V.at(PK, 0.46).k === 'toca' && V.at(PK, 0.88).snow > 0 && Math.abs(V.sunShare(PK) - 0.75) < 0.02 && JSON.stringify(PK) === JSON.stringify(PG), V.sunShare(PK).toFixed(2));

// Tatev: the afternoon storm on the climb out of the gorge (a downpour, short hail, the rain's tail with a rainbow), no snow, ~76 % sun, night at the end
const TV = V.urnik(C.TRACKS.find(d => d.id === 'tatev'));
check('Tatev: nevihta na vzponu, toča, mavrica, brez snega, ~76 % sonca, noč na koncu', V.at(TV, 0.47).k === 'nevihta' && V.at(TV, 0.56).k === 'toca' && V.at(TV, 0.65).bow === 1 && TV.every(p => !/^sneg/.test(p.k)) && Math.abs(V.sunShare(TV) - 0.76) < 0.02 && V.at(TV, 0.95).k === '' && V.day(0.95).night, V.sunShare(TV).toFixed(2));

// the grip under snow and hail (docs/dez-sneg.md: packed snow 22–38 % of dry; the snowy tarmac of the game 0.46)
check('oprijem: sonce in dež 1', V.grip(V.at(U, 0.5)) === 1 && V.grip(V.at(U, 0.3)) === 1);
check('oprijem: sneg globlji = manj', V.grip({ snow: 1, s: 1 }) === 0.7 && V.grip({ snow: 2, s: 1 }) === 0.46 && V.grip({ snow: 3, s: 1 }) >= 0.22 && V.grip({ snow: 3, s: 1 }) <= 0.38);
check('oprijem: toča 0,7, pride postopoma', V.grip({ hail: 1, s: 1 }) === 0.7 && V.grip({ hail: 1, s: 0.5 }) === 0.85);
check('oprijem: Pikes Peak zvečer na snegu', V.grip(V.at(PK, 0.88)) < 1, V.grip(V.at(PK, 0.88)));
// a snow piece comes and goes over its ramp: the grip is a number all the way (never NaN: at()'s snow is a fraction there, its depth whole),
// falling from 1 to the depth's grip and back, for every depth
{
  let ok = true, worst = '';
  for (let d = 1; d <= 3; d++) {
    const S = V.urnik({ vremeUrnik: [{ od: 0.4, do: 0.5, k: 'sneg' + d }] }); let p = 1;
    for (let f = 0.37; f <= 0.53; f += 0.0005) {
      const w = V.at(S, f), g = V.grip(w), in1 = f < 0.4, out = f > 0.5;
      if (!Number.isFinite(g) || g > 1 || g < V.SNOW_G[d] - 1e-9 || (in1 && g > p + 1e-9) || (out && g < p - 1e-9) || (w.s > 0 && w.depth !== d) || V.depthOf(w) !== (w.s > 0 ? d : 0)) { ok = false; worst = `sneg${d} f ${f.toFixed(4)} g ${g}`; }
      p = g;
    }
    if (V.grip(V.at(S, 0.45)) !== V.SNOW_G[d]) { ok = false; worst = `sneg${d} v polni moči`; }
  }
  for (let f = 0.8; f <= 0.95; f += 0.0005) if (!Number.isFinite(V.grip(V.at(PK, f)))) { ok = false; worst = `Pikes f ${f.toFixed(4)}`; }
  check('oprijem: sneg pride in gre postopoma (število na vsej rampi, nikoli NaN)', ok, worst);
}

// the rain of every road's schedule as the race's plan: points in order, none over another; the same rain as at() gives; the rain and the grip
// without a jump (in a thousandth of the race at most a fifteenth of the whole: RAMP)
for (const d of C.TRACKS.filter(d => V.has(d))) {
  const U = V.urnik(d), P = V.dez(U); let why = '', pr = 0, pg = 1;
  P.forEach((p, i) => { if (!(p.fd > 0) || p.f < 0 || p.f + p.fd > 1 || p.to < 0 || p.to > 1 || i && p.f < P[i - 1].f + P[i - 1].fd - 1e-9) why = why || `točka ${i}: ${JSON.stringify(p)}`; });
  if (P.length && P[P.length - 1].to !== 0) why = why || 'dež se ne konča';
  for (const q of U) if (Math.abs(V.rainAt(P, q.od) - (V.KINDS[q.k].rain || 0)) > 1e-3) why = why || `dež v kosu ${q.k}`;
  for (let j = 0; j <= 1000; j++) {
    const f = j / 1000, w = V.at(U, f), g = V.grip(w), st = 0.001 / V.RAMP + 1e-3;
    if (w.rain !== V.rainAt(P, f) || Math.abs(w.rain - pr) > st || Math.abs(g - pg) > st) why = why || `f ${f}: dež ${pr} → ${w.rain}, oprijem ${pg} → ${g}`;
    pr = w.rain; pg = g;
  }
  check(`${d.id}: dež kot načrt dirke, brez skokov dežja in oprijema`, !why, why || `${P.length} točk`);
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
      const f = W.f, q = V.at(U, f).rain; if (Math.abs(r.rain - q) > 0.02) out.bad = out.bad || `f ${f.toFixed(4)}: ${r.rain.toFixed(3)}, urnik ${q.toFixed(3)}`;
      if (W.ev !== ev) { ev = W.ev; out.ev.push(W.evK + '@' + f.toFixed(3)); }
      if (f < 0.6) out.wet = Math.max(out.wet, W.water); if (f > 0.81 && f < 0.82) out.dry = W.line;
      for (let i = 1; i < W.plan.length; i++) if (W.plan[i].at < W.plan[i - 1].at + W.plan[i - 1].dur - 0.11) out.bad = out.bad || `točki ${i - 1} in ${i} čez ob ${t.toFixed(0)} s`;
    }
    out.end = W.plan.every(p => p.end && p.at >= 0 && p.at + p.dur <= sec + 1); return out;
  };
  for (const sec of [240, 1800]) {
    const o = run(sec);
    check(`v dirki (${sec} s): dež po deležu proge, časi točk pravi in po vrsti`, o.day && o.med && o.end && !o.bad, o.bad || `${o.n} točk; ${o.ev.join(' ')}`);
    check(`v dirki (${sec} s): cesta se zmoči in do snega posuši`, o.wet > 0.35 && o.dry < 0.05, `voda do ${o.wet.toFixed(2)}, idealna linija pozneje ${o.dry.toFixed(2)}`);
  }
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
