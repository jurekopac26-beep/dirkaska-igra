// Zaščite pull requesta v CI (posel »Zaščite« v .github/workflows/tests.yml; O-1-32, CLAUDE.md »Postopek«). Samo commiti pull requesta (<osnova>..<glava>,
// brez združitvenih commitov):
//   1. tests/golden/** sme spremeniti samo commit, ki ga napiše golden.yml (avtor github-actions[bot] in zadeva »golden: osvežitev (Actions)«);
//      edina izjema (uporabnik, 22. 12. 2026, #1932): zapis njegovega dovoljenja za eno zamrznjeno progo v tests/golden/testne-proge.json, kot ga
//      naredi node tests/testne-proge.test.js --dovoli <id> "<prošnja uporabnika, datum>" (zapisDovoljenja spodaj); posnetki ostanejo zaklenjeni;
//   2. sporočilo commita nima imena modela (Opus, Sonnet, Haiku, Fable); dovoljeno je »Co-Authored-By: Claude <noreply@anthropic.com>«.
//   node tools/ci-zascite.js <osnova> <glava>     (izhod 1 in seznam napak, če kateri commit krši pravilo)
'use strict';
const { spawnSync } = require('child_process');

const GOLDEN_AVTOR = '41898282+github-actions[bot]@users.noreply.github.com';   // (golden.yml: git config user.email)
const GOLDEN_ZADEVA = 'golden: osvežitev (Actions)';                            // (golden.yml: git commit -m)
const DOVOLJENJA = 'tests/golden/testne-proge.json';                            // (seznam zamrznjenih prog: tests/testne-proge.test.js)
const MODEL = /\b(opus|sonnet|haiku|fable)\b/i;

const git = (args) => {
  const r = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr.trim()}`);
  return r.stdout;
};

// Izjema pravila 1: commit v tests/golden spremeni samo seznam zamrznjenih prog, na konec doda eno dovoljenje za eno progo s seznama (datum in
// prošnja uporabnika) in prepiše samo prstne odtise datotek te proge; stara dovoljenja, seznam prog in odtisi drugih prog ostanejo enaki.
// Vrne '', ko izjema velja, sicer razlog, zakaj ne.
function zapisDovoljenja(sha, golden) {
  if (golden.length !== 1) return 'commit spremeni še drugo datoteko v tests/golden';
  const [, , prej, potem, stanje] = git(['diff-tree', '--no-commit-id', '-r', '--root', '--no-abbrev', sha, '--', DOVOLJENJA]).split(/\s+/);
  if (stanje !== 'M') return 'seznam je dodan ali izbrisan';
  const vsebini = [prej, potem].map((blob) => git(['cat-file', 'blob', blob]));
  let staro, novo;
  try { [staro, novo] = vsebini.map((v) => JSON.parse(v)); } catch { return 'seznam ni veljaven JSON'; }
  if (![staro, novo].every((s) => s && Array.isArray(s.proge) && Array.isArray(s.dovoljenja) && s.datoteke && typeof s.datoteke === 'object')) return 'seznam nima prave oblike';
  const enako = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const { dovoljenja: d0, datoteke: f0, ...ostalo0 } = staro, { dovoljenja: d1, datoteke: f1, ...ostalo1 } = novo;
  if (!enako(ostalo0, ostalo1)) return 'spremenjeno je še kaj poleg dovoljenja in prstnih odtisov (seznam prog?)';
  if (d1.length !== d0.length + 1 || !enako(d1.slice(0, -1), d0)) return 'dodano ni natanko eno dovoljenje na koncu, stara pa enaka';
  const { datum, proga, razlog } = d1[d1.length - 1] || {};
  if (!staro.proge.includes(proga)) return 'dovoljenje ni za eno progo s seznama zamrznjenih';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum) || typeof razlog !== 'string' || !razlog.trim()) return 'dovoljenje nima datuma ali prošnje uporabnika';
  const njena = (f) => f.replace(/\.[^./]+$/, '').toLowerCase().split(/[/\-_.]/).includes(proga);   // (id kot del imena: isto pravilo kot v tests/testne-proge.test.js)
  const tuja = Object.keys({ ...f0, ...f1 }).find((f) => f0[f] !== f1[f] && !njena(f));
  return tuja ? `spremenjen je prstni odtis datoteke, ki ni od proge ${proga} (${tuja})` : '';
}

// seznam napak za commite osnova..glava
function preveri(osnova, glava) {
  const napake = [];
  const shas = git(['rev-list', '--no-merges', `${osnova}..${glava}`]).split('\n').filter(Boolean);
  for (const sha of shas) {
    const [email, zadeva] = git(['log', '-1', '--format=%ae%n%s', sha]).split('\n');
    const sporocilo = git(['log', '-1', '--format=%B', sha]);
    const kratek = sha.slice(0, 9);
    const golden = git(['diff-tree', '--no-commit-id', '--name-only', '-r', '--root', sha]).split('\n').filter((f) => f.startsWith('tests/golden/'));
    if (golden.length && !(email === GOLDEN_AVTOR && zadeva === GOLDEN_ZADEVA)) {
      const zakajNe = golden.includes(DOVOLJENJA) ? zapisDovoljenja(sha, golden) : null;   // ('': izjema velja; null: seznama ne spreminja)
      if (zakajNe !== '') {
        napake.push(`${kratek}: spreminja ${golden[0]}${golden.length > 1 ? ` (+${golden.length - 1})` : ''}, commita pa ni naredil golden.yml (O-1-32: golden osveži samo Actions, »Osvežitev golden«)`
          + (zakajNe ? `; izjema za zapis dovoljenja zamrznjene proge ne velja: ${zakajNe}` : ''));
      }
    }
    const m = sporocilo.match(MODEL);
    if (m) napake.push(`${kratek}: sporočilo vsebuje ime modela »${m[0]}« (CLAUDE.md: brez imen modelov; dovoljeno je »Co-Authored-By: Claude <noreply@anthropic.com>«)`);
  }
  return napake;
}

module.exports = { preveri };

if (require.main === module) {
  const [osnova, glava] = process.argv.slice(2);
  if (!osnova || !glava) { console.error('uporaba: node tools/ci-zascite.js <osnova> <glava>'); process.exit(2); }
  let napake;
  try { napake = preveri(osnova, glava); } catch (e) { console.error(e.message); process.exit(2); }
  if (napake.length) { console.error('Zaščite CI:\n' + napake.map((n) => '  ' + n).join('\n')); process.exit(1); }
  console.log('Zaščite CI: v redu');
}
