// The menu's track pictures (assets/tracks/<id>.webp and <id>-rain.webp: the model of the land, dry and in the rain) made again from the
// game as it stands in this folder, for any list of tracks, in one step: the drawing (maketa-menija/orodja/dio2.mjs, several browsers at
// once), the cut and the rainy colours (mkwebp.py), the check against the picture there now (the same frame, the file's size within
// 20 %) and one sheet with the old and the new next to each other. The frame of each track is its row in maketa-menija/orodja/proge.json
// (first) or proge_igra.json. Frozen tracks (test, pending) are left out.
//   node tools/slike-prog.mjs cusco,spa            draw, check, sheet (test-results/slike-prog/): nothing in assets/ changes
//   node tools/slike-prog.mjs cusco,spa --write    the same, then those that passed the check go to assets/tracks/
//   node tools/slike-prog.mjs cusco,spa --copy     no drawing: the pictures of the last run that passed go to assets/tracks/ (look at the
//                                                  sheet first, name only the good ones)
//   --force: also those that did not pass; --jobs 3: browsers at once
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..'), TOOLS = path.join(REPO, 'maketa-menija', 'orodja');
const OUT = path.join(REPO, 'test-results', 'slike-prog'), RAW = path.join(OUT, 'raw'), NEW = path.join(OUT, 'novo'), CUR = path.join(REPO, 'assets', 'tracks');
const args = process.argv.slice(2), has = (k) => { const i = args.indexOf(k); if (i >= 0) args.splice(i, 1); return i >= 0; };
const WRITE = has('--write'), COPY = has('--copy'), FORCE = has('--force'), j = args.indexOf('--jobs'), JOBS = j >= 0 ? +args.splice(j, 2)[1] : 3;
const asked = [...new Set(args.join(',').split(',').filter(Boolean))];
if (!asked.length || !(JOBS >= 1)) { console.log('node tools/slike-prog.mjs <id>,<id>,… [--write | --copy] [--force] [--jobs 3]'); process.exit(2); }

const { loadCore } = createRequire(import.meta.url)('../tests/lib/core.js'), TR = loadCore().TRACKS;
const read = (f) => JSON.parse(fs.readFileSync(path.join(TOOLS, f), 'utf8')), ROWS = [...read('proge.json'), ...read('proge_igra.json')];
const bad = [], ids = asked.filter(id => {
  const d = TR.find(t => t.id === id), why = !d ? 'no such track' : d.test || d.pending ? 'frozen' : !ROWS.some(r => r[0] === id) ? 'no row in proge_igra.json' : '';
  if (why) bad.push(id + ': ' + why); return !why;
});
for (const b of bad) console.log('SKIP', b);
fs.mkdirSync(RAW, { recursive: true }); fs.mkdirSync(NEW, { recursive: true });

const run = (c, a) => new Promise(done => spawn(c, a, { cwd: TOOLS, stdio: 'inherit', env: { ...process.env, GAME: REPO, RAW, LIM: CUR } }).on('close', done));
if (!COPY) {
  for (const id of ids) for (const k of ['', '-rain']) { fs.rmSync(path.join(RAW, 'w_' + id + k + '.png'), { force: true }); fs.rmSync(path.join(NEW, id + k + '.webp'), { force: true }); }
  const queue = ids.slice();
  await Promise.all(Array.from({ length: Math.min(JOBS, ids.length) }, async (_, n) => {
    while (queue.length) {   // (one track a process: a world that breaks takes no other with it)
      const id = queue.shift(), row = ROWS.find(r => r[0] === id), f = path.join(OUT, 'job-' + n + '.json');
      fs.writeFileSync(f, JSON.stringify([[id, 'w_' + id, { ...row[2], wet: true }]]));
      await run(process.execPath, ['dio2.mjs', f]);
      fs.rmSync(f, { force: true });
      if (['', '-rain'].every(k => fs.existsSync(path.join(RAW, 'w_' + id + k + '.png')))) await run('python3', ['mkwebp.py', NEW, id]);   // (cut right after its drawing)
    }
  }));
}

// the check: the picture's shape (the frame: within 3 %) and the files' sizes (within 20 %) against the pictures there now
const size = (f) => { const b = fs.readFileSync(f), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : k === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, ((b.readUInt32LE(21) >> 14) & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
const good = [], sheet = [];
for (const id of ids) {
  const why = [], num = [];
  for (const k of ['', '-rain']) {
    const a = path.join(CUR, id + k + '.webp'), b = path.join(NEW, id + k + '.webp');
    if (!fs.existsSync(b)) { why.push('not drawn' + k); continue; }
    if (!fs.existsSync(a)) { num.push('new'); continue; }
    const p = size(a), q = size(b), r = fs.statSync(b).size / fs.statSync(a).size, f = (q[0] / q[1]) / (p[0] / p[1]);
    num.push(`${p.join('x')} -> ${q.join('x')}, ${r.toFixed(2)}`);
    if (Math.abs(f - 1) > 0.03) why.push('frame' + k + ' ' + f.toFixed(2)); if (r < 0.8 || r > 1.2) why.push('size' + k + ' ' + r.toFixed(2));
  }
  if (fs.existsSync(path.join(NEW, id + '.webp'))) sheet.push(id);
  if (!why.length) good.push(id);
  console.log(why.length ? 'CHECK' : 'OK   ', id, num.join(' | '), why.join('; '));
}
// the sheet: a row a track (dry now, dry new, rain now, rain new)
if (!COPY && sheet.length) spawnSync('python3', ['-I', '-c', `
import os, sys
from PIL import Image, ImageDraw
cur, new, out, ids = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
W, H = 400, 330
for n in range(0, len(ids), 6):
    part = ids[n:n + 6]; S = Image.new('RGB', (W * 4, H * len(part)), (38, 42, 50)); D = ImageDraw.Draw(S)
    for r, t in enumerate(part):
        for c, (d, k, l) in enumerate(((cur, '', 'prej'), (new, '', 'potem'), (cur, '-rain', 'prej'), (new, '-rain', 'potem'))):
            f = os.path.join(d, t + k + '.webp')
            if os.path.exists(f):
                im = Image.open(f).convert('RGBA'); im.thumbnail((W - 10, H - 26), Image.LANCZOS)
                S.paste(im, (c * W + (W - im.width) // 2, r * H + 22 + (H - 26 - im.height) // 2), im)
            D.text((c * W + 8, r * H + 5), t + k + '  ' + l, fill=(255, 255, 255))
    f = os.path.join(out, 'prej-potem-%d.png' % (n // 6 + 1)); S.save(f); print(f)
`, CUR, NEW, OUT, ...sheet], { stdio: 'inherit' });
if (WRITE || COPY) {
  const put = FORCE ? ids.filter(id => ['', '-rain'].every(k => fs.existsSync(path.join(NEW, id + k + '.webp')))) : good;
  for (const id of put) for (const k of ['', '-rain']) fs.copyFileSync(path.join(NEW, id + k + '.webp'), path.join(CUR, id + k + '.webp'));
  console.log('assets/tracks:', put.length, 'tracks', put.join(','));
}
process.exit(bad.length || good.length < ids.length ? 1 : 0);
