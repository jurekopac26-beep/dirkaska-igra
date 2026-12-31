// Savusavu without an invisible fence: the line that stops a car beside the road (def.rock in js/tracks/savusavu.js) is where the guard rails and the
// houses of the drawn world stand, and the ground beside the road is neither a bank nor a drop (tools/savusavu-ovire.mjs --check, its own browser)
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { ROOT } from './lib.mjs';
const t = spawnSync(process.execPath, [path.join(ROOT, 'tools/savusavu-ovire.mjs'), '--check'], { encoding: 'utf8', timeout: 400000 }), ok = t.status === 0;
console.log(`${ok ? 'OK  ' : 'FAIL'} def.rock follows the rails and the houses the world draws${ok ? '' : ': ' + (t.stdout + t.stderr).trim().split('\n').slice(-4).join(' | ')}`);
process.exitCode = ok ? 0 : 1;
