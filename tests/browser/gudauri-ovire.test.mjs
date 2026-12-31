// Gudauri without an invisible fence: the line that stops a car beside the road (def.rock in js/tracks/gudauri.js) is where the guard rails and the
// houses of the drawn world stand and the bank rises, and with no rail the ground beside the road is no drop (tools/gudauri-ovire.mjs --check, its own browser)
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { ROOT } from './lib.mjs';
const t = spawnSync(process.execPath, [path.join(ROOT, 'tools/gudauri-ovire.mjs'), '--check'], { encoding: 'utf8', timeout: 400000 }), ok = t.status === 0;
console.log(`${ok ? 'OK  ' : 'FAIL'} def.rock follows the rails, the houses and the bank the world draws${ok ? '' : ': ' + (t.stdout + t.stderr).trim().split('\n').slice(-4).join(' | ')}`);
process.exitCode = ok ? 0 : 1;
