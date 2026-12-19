// README »Zasluge« is made from docs/zasluge/*.md (tools/zasluge.mjs): README.md equals what it builds, every file holds only »- …«
// lines, no line is in two files, and building it again changes nothing. A credit goes into docs/zasluge/<id>.md, never README.md itself.
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const { pathToFileURL } = require('url');

(async () => {
  const ROOT = path.join(__dirname, '..');
  const Z = await import(pathToFileURL(path.join(ROOT, 'tools', 'zasluge.mjs')).href);
  const dir = path.join(ROOT, 'docs', 'zasluge');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
  assert.ok(files.length > 50, 'docs/zasluge ima datoteke');
  const seen = new Map();
  for (const f of files) {
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(l => l.trim());
    assert.ok(lines.length, `docs/zasluge/${f}: prazna`);
    for (const l of lines) {
      assert.ok(l.startsWith('- '), `docs/zasluge/${f}: vrstica ni »- …«: ${l.slice(0, 80)}`);
      assert.ok(!seen.has(l), `docs/zasluge/${f}: vrstica je že v ${seen.get(l)}: ${l.slice(0, 80)}`);
      seen.set(l, f);
    }
  }
  const list = Z.bullets(ROOT);
  assert.strictEqual(list.length, seen.size);
  assert.ok(list.length >= 496, 'vse vrstice »Zasluge«');
  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.strictEqual(Z.build(readme, list), readme, 'README.md »Zasluge« ni enak docs/zasluge: poženi node tools/zasluge.mjs');
  assert.strictEqual(Z.build(Z.build(readme, list), list), readme, 'sestavljanje je idempotentno');
  assert.ok(Z.run(ROOT, true).ok);
  console.log(`OK: README »Zasluge« = docs/zasluge (${files.length} datotek, ${list.length} vrstic)`);
})().catch(e => { console.error(e); process.exit(1); });
