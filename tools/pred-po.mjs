// Slike pred/po za eno progo in eno vejo (predlog 7 5. 12.): ovoj okoli tools/shot.mjs — kamera za avtom (chase), deviceScaleFactor 1
// (privzeto v Playwright), 360 x 640 in 640 x 360. Veja (po) in primerjava (pred, privzeto origin/main) se vzameta z git archive v začasno
// mapo, slike gredo v začasno mapo (privzeto <tmp>/pred-po/<proga>-<veja>/), nikoli v repozitorij: slik ne commitamo.
//   node tools/pred-po.mjs <proga> <veja> [--m 0,900] [--pred <ref>] [--out <mapa>] [--velika] [--dry-run]
//   node tools/pred-po.mjs medeu dodelava/medeu --m 0,1200
// Izhod: <out>/<proga>-<m>m-<pokonci|lezece>-{pred,po,primerjava}.png in povzetek.md (koliko pikslov se je spremenilo).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GAME = ['index.html', 'sw.js', 'manifest.webmanifest', 'js', 'css', 'assets', 'fonts', 'icons'];   // (kot predRoot v tools/shot.mjs)
const git = (...a) => { const r = spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 }); return r.status === 0 ? r.stdout.trim() : null; };

export function nacrt(argv, tmp = os.tmpdir()) {
  const a = [...argv], flag = (k) => { const i = a.indexOf(k); return i >= 0 ? a.splice(i, 2)[1] : null; }, has = (k) => { const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); return i >= 0; };
  const dry = has('--dry-run'), velika = has('--velika'), m = flag('--m') || '0', pred = flag('--pred') || 'origin/main', out = flag('--out');
  const [proga, veja, ...rest] = a;
  if (!proga || !veja || rest.length || !/^[\w-]+$/.test(proga) || !/^[\w./-]+$/.test(veja) || !/^\d+(,\d+)*$/.test(m)) return { napaka: true };
  const ime = proga + '-' + veja.replace(/[^\w-]+/g, '_'), base = out ? path.resolve(out) : path.join(tmp, 'pred-po', ime);
  return {
    dry, proga, veja, pred, m, out: base, poDir: path.join(tmp, 'pred-po', '_po-' + ime),
    shot: [proga, '--m', m, '--pred', pred, '--out', base, ...(velika ? ['--velika'] : [])],
  };
}

// ref veje: origin/<veja>, sicer <veja>, sicer git fetch origin <veja>
function refVeje(veja) {
  for (const r of ['origin/' + veja, veja]) if (git('rev-parse', '--verify', '-q', r + '^{commit}')) return r;
  if (git('fetch', '-q', 'origin', `${veja}:refs/remotes/origin/${veja}`) == null) return null;
  return 'origin/' + veja;
}

function main(argv) {
  const p = nacrt(argv);
  if (p.napaka) { console.log('uporaba: node tools/pred-po.mjs <proga> <veja> [--m 0,900] [--pred <ref>] [--out <mapa>] [--velika] [--dry-run]'); return 2; }
  if (p.dry) {
    console.log(`pred-po (dry-run): proga ${p.proga}, po = veja ${p.veja} (git archive v ${p.poDir}), pred = ${p.pred}`);
    console.log(`  node tools/shot.mjs ${p.shot.join(' ')} --root ${p.poDir}`);
    console.log(`  slike: ${p.out} (ne v repozitorij)`);
    return 0;
  }
  const ref = refVeje(p.veja), sha = ref && git('rev-parse', ref + '^{commit}');
  if (!sha) { console.error('pred-po: veje ' + p.veja + ' ni (tudi ne na origin)'); return 2; }
  if (!git('ls-tree', '--name-only', sha, 'js/tracks/' + p.proga + '.js')) console.log(`opozorilo: na ${p.veja} ni js/tracks/${p.proga}.js (proga je morda v drugi datoteki)`);
  fs.rmSync(p.poDir, { recursive: true, force: true }); fs.mkdirSync(p.poDir, { recursive: true });
  const list = (git('ls-tree', '--name-only', sha) || '').split('\n').filter(n => GAME.includes(n));
  const x = spawnSync('bash', ['-c', 'set -o pipefail; git archive "$1" -- "${@:2}" | tar -x -C "$0"', p.poDir, sha, ...list], { cwd: ROOT, stdio: 'inherit' });
  if (x.status !== 0) return 2;
  fs.mkdirSync(p.out, { recursive: true });
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'shot.mjs'), ...p.shot, '--root', p.poDir], { cwd: ROOT, stdio: 'inherit' });
  console.log(`po: ${p.veja} (${sha.slice(0, 10)}), pred: ${p.pred}; slike in povzetek.md: ${p.out}`);
  return r.status ?? 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
