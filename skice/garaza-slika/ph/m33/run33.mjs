// Zagon izrisa za sporočilo 33: node ph/m33/run33.mjs <ime> <lo|hi> ['<json dopolnila>']
// Osnova so možnosti ph/m33/opt_ref.json; "q" se dopolni (ne zamenja), "probe": "@datoteka" se prebere iz datoteke.
// Ura je pripeta (PH_CLOCK), izhod gre v ph/m33/f/<ime>.
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [name, res, extra] = process.argv.slice(2);
const o = JSON.parse(fs.readFileSync(path.join(W, 'ph/m33/opt_ref.json'), 'utf8')), x = extra ? JSON.parse(extra) : {};
for (const [k, v] of Object.entries(x)) { if (k === 'q' || k === 'wash' || k === 'opt' || k === 'svc') o[k] = Object.assign({}, o[k], v); else o[k] = v; }
for (const k of Object.keys(o.q)) if (o.q[k] === null) delete o.q[k];
if (res === 'lo') { o.dsf = 2.8125; o.jit = 1; } else { o.dsf = 5.625; o.jit = 4; }
if (typeof o.probe === 'string' && o.probe.startsWith('@')) o.probe = fs.readFileSync(path.resolve(W, o.probe.slice(1)), 'utf8');
const out = 'ph/m33/f/' + name; fs.mkdirSync(path.join(W, out), { recursive: true });
fs.writeFileSync(path.join(W, out, 'opt.json'), JSON.stringify(o, null, 1));
const r = spawnSync('node', ['ph/m33/rend33.mjs', out, JSON.stringify(o)], { cwd: W, env: Object.assign({}, process.env, { PH_CLOCK: process.env.PH_CLOCK || '2026-12-13T16:28:00Z' }), encoding: 'utf8', maxBuffer: 1 << 26 });
fs.writeFileSync(path.join(W, 'ph/m33/f_' + name + '.log'), (r.stdout || '') + (r.stderr || ''));
console.log(name, 'exit', r.status, (r.stdout || '').trim().split('\n').slice(-2).join(' | ').slice(0, 300));
if (r.status !== 0) { console.log((r.stderr || '').slice(-1500)); process.exit(1); }
