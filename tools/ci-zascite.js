// Zaščite pull requesta v CI (posel »Zaščite« v .github/workflows/tests.yml; O-1-32, CLAUDE.md »Postopek«). Samo commiti pull requesta (<osnova>..<glava>,
// brez združitvenih commitov):
//   1. tests/golden/** sme spremeniti samo commit, ki ga napiše golden.yml (avtor github-actions[bot] in zadeva »golden: osvežitev (Actions)«);
//   2. sporočilo commita nima imena modela (Opus, Sonnet, Haiku, Fable); dovoljeno je »Co-Authored-By: Claude <noreply@anthropic.com>«.
//   node tools/ci-zascite.js <osnova> <glava>     (izhod 1 in seznam napak, če kateri commit krši pravilo)
'use strict';
const { spawnSync } = require('child_process');

const GOLDEN_AVTOR = '41898282+github-actions[bot]@users.noreply.github.com';   // (golden.yml: git config user.email)
const GOLDEN_ZADEVA = 'golden: osvežitev (Actions)';                            // (golden.yml: git commit -m)
const MODEL = /\b(opus|sonnet|haiku|fable)\b/i;

const git = (args) => {
  const r = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')}: ${r.stderr.trim()}`);
  return r.stdout;
};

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
      napake.push(`${kratek}: spreminja ${golden[0]}${golden.length > 1 ? ` (+${golden.length - 1})` : ''}, commita pa ni naredil golden.yml (O-1-32: golden osveži samo Actions, »Osvežitev golden«)`);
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
