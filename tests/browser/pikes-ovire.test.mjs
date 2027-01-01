// Pikes Peak (asphalt and gravel) without an invisible fence: what stops a car beside the road (def.rock and def.pillars in js/tracks/pikes.js and
// pikesg.js) is where the drawn guard rails, vehicles and buildings stand (tools/pikes-ovire.mjs --check, its own browser). Among the browser
// tests, because on main the Node tests run on a machine without a browser.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { ROOT } from './lib.mjs';
const t = spawnSync(process.execPath, [path.join(ROOT, 'tools/pikes-ovire.mjs'), '--check'], { encoding: 'utf8', timeout: 400000 }), ok = t.status === 0;
console.log(`${ok ? 'OK  ' : 'FAIL'} def.rock and def.pillars follow what the world draws, on both roads${ok ? '' : ': ' + (t.stdout + t.stderr).trim().split('\n').slice(-6).join(' | ')}`);
process.exitCode = ok ? 0 : 1;
