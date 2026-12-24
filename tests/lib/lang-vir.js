// The source of the dictionary as the page loads it: every js/lang/<id>.js (the tracks' own words) and then js/lang.js. For the tests that
// run it in a vm context of their own (vm.runInContext) or look for a track's words in its text.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), DIR = path.join(ROOT, 'js', 'lang');
module.exports = () => fs.readdirSync(DIR).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(DIR, f), 'utf8'))
  .concat(fs.readFileSync(path.join(ROOT, 'js', 'lang.js'), 'utf8')).join('\n');
