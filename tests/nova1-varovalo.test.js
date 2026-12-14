// Physics Test V1 (the branch physics-test-v1): the guard of everything the new dry-weather NOVA model must leave as it is on main.
// The new model (Car._nova1, the NV1 path) drives only a 'nova' car in dry summer weather; the classic physics ('cs', Car.stepCS) in every
// weather and the 'nova' physics in the rain, in winter (snow) and on ice must stay bit for bit as on main.
// Checked here: races with a fixed sequence of commands (the player: the autopilot and scripted steering, throttle, brake and handbrake in
// turn, so the car also leaves the road, meets the walls and the grass; with rivals) on Jezero and Toskana and on a makadam and an ice
// track; every car's position, speed, heading and turn rate at every step go into a digest (the bits of the numbers, not rounded), and
// the digest must equal the one recorded from main's code (tests/golden/nova1-varovalo.json; recorded with
// `GAME_ROOT=<a checkout of main> node tests/nova1-varovalo.test.js --update`, never from this branch's own code).
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { loadCore } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
const DT = 1 / 120, REF = path.join(__dirname, 'golden', 'nova1-varovalo.json'), UPDATE = process.argv.includes('--update');
// [name, track, physics, the race's weather, the player's car, seconds]
const RUNS = [
  ['cs suho jezero', 'jezero', 'cs', {}, 'kaze', 50],
  ['cs suho toskana', 'toskana', 'cs', {}, 'formula', 50],
  ['cs dez toskana', 'toskana', 'cs', { rain: 1 }, 'pico', 50],
  ['cs zima jezero', 'jezero', 'cs', { winter: true }, 'vortex', 40],
  ['cs led envalira', 'envalira', 'cs', {}, 'rally', 40],
  ['nova dez jezero', 'jezero', 'nova', { rain: 1 }, 'kaze', 50],
  ['nova rahel dez toskana', 'toskana', 'nova', { rain: 0.4 }, 'formula', 50],
  ['nova dez toskana tovornjak', 'toskana', 'nova', { rain: 1 }, 'titan', 40],
  ['nova zima jezero', 'jezero', 'nova', { winter: true }, 'vortex', 50],
  ['nova zima dez toskana', 'toskana', 'nova', { winter: true, rain: 0.7 }, 'tiger', 40],
  ['nova sneg makadam gora', 'gora', 'nova', { winter: true }, 'rally', 40],
  ['nova led envalira', 'envalira', 'nova', {}, 'pico', 50],
];
// the player's commands at step k: 12 s of the autopilot, then 8 s scripted (full lock left and right, lifts, hard braking, the handbrake)
function drive(race, k) {
  const P = race.player, t = k * DT, u = t % 20;
  if (P.stuckT > 3 || P.wrongT > 3) race.rescue(P);
  if (u < 12) { P.digitalSteer = false; C.aiControl(P, race, DT); return; }
  const q = u - 12;
  P.digitalSteer = true; P.inHand = q > 6.2 && q < 6.9 ? 1 : 0;
  P.inSteer = q < 1 ? 0 : q < 2.5 ? 1 : q < 4 ? -1 : q < 5 ? 0.5 : q < 7 ? -0.6 : 0;
  P.inThr = q < 2 ? 1 : q < 2.6 ? 0 : q < 4.6 ? 1 : q < 5.6 ? 0 : 0.7;
  P.inBrk = q > 2 && q < 2.6 ? 1 : q > 4.6 && q < 5.4 ? 1 : q > 7.4 ? 0.8 : 0;
}
function digest(run) {
  const [, tid, phys, wx, mid, secs] = run, orig = Math.random;
  try {
    Math.random = seeded(11);
    const T = new C.Track(C.TRACKS.find(d => d.id === tid));
    const race = new C.Race(T, Object.assign({ numAI: 5, playerGrid: 4, laps: 3, playerModel: C.MODELS.find(m => m.id === mid), assist: 1, seed: 9, difficulty: 1, damage: 2, phys }, wx));
    race.start();
    const h = crypto.createHash('sha256'), buf = new Float64Array(9), b8 = new Uint8Array(buf.buffer), n = Math.round(secs / DT);
    let fin = true;
    for (let k = 0; k < n; k++) {
      Math.random = seeded(1000 + k);
      drive(race, k);
      race.step(DT);
      for (const c of race.cars) { buf[0] = c.x; buf[1] = c.z; buf[2] = c.y; buf[3] = c.h; buf[4] = c.vx; buf[5] = c.vz; buf[6] = c.w; buf[7] = c.vl; buf[8] = c.vt; h.update(b8); fin = fin && Number.isFinite(c.x + c.z + c.h + c.vx + c.vz + c.w); }
    }
    const P = race.player;
    return { d: h.digest('hex'), fin, phys: P.phys, wet: P.wet, w: P.wx.w, dist: Math.round(P.dist) };
  } finally { Math.random = orig; }
}

const out = {}, checks = [];
for (const r of RUNS) out[r[0]] = digest(r);
if (UPDATE) {
  fs.writeFileSync(REF, JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.d])), null, 1) + '\n');
  console.log('recorded ' + RUNS.length + ' digests into ' + path.relative(process.cwd(), REF));
} else {
  const ref = JSON.parse(fs.readFileSync(REF, 'utf8'));
  for (const r of RUNS) { const o = out[r[0]];
    checks.push({ name: `${r[0]}: as on main, bit for bit`, ok: o.fin && o.d === ref[r[0]], detail: `${o.phys}, grip ${o.wet.toFixed(3)}, water ${o.w.toFixed(2)}, the player ${o.dist} m, ${o.d.slice(0, 12)}${o.d === ref[r[0]] ? '' : ' != main ' + String(ref[r[0]]).slice(0, 12)}` }); }
  // the scenarios do what their names say: a 'nova' car in the 'nova' ones, the weather not the dry summer one in any 'nova' one
  checks.push({ name: 'every nova scenario drives nova and none in dry summer weather', ok: RUNS.every(r => out[r[0]].phys === r[2] && (r[2] !== 'nova' || out[r[0]].wet < 1)), detail: RUNS.filter(r => r[2] === 'nova').map(r => out[r[0]].wet.toFixed(2)).join(' ') });
  let bad = 0;
  console.log('== nova 1: varovalo (cs in nova v dežju, snegu in na ledu kot na main)');
  for (const c of checks) { if (!c.ok) bad++; console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.name}${c.detail ? ' — ' + c.detail : ''}`); }
  console.log(bad ? `FAIL: ${bad} of ${checks.length} checks` : `OK: all ${checks.length} checks`);
  process.exitCode = bad ? 1 : 0;
}
