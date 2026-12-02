// Opis pull requesta in oznaka lastnika (posel »Opis PR« v .github/workflows/opis-pr.yml; predloga .github/pull_request_template.md,
// računi in zaklep teme v docs/lastniki.md, odločitev uporabnika O-2-20):
//  1. pull request, ki ni osnutek, ima v opisu vrstico »Lastnik: <račun> …« in razdelek ali vrstico »Predaja«; brez njiju je posel
//     rdeč (osnutek samo opozorilo). Nadomestni »<račun>« iz predloge ne šteje;
//  2. iz vrstice »Lastnik:« doda oznako v-delu:<račun> (računi v RACUNI) in odstrani druge oznake v-delu:. Neznan račun: opozorilo, oznak
//     ne spremeni. Velja tudi za osnutke (zaklep teme).
//   node tools/opis-pr.js --dogodek <event.json> [--oznake] [--github]
//     --dogodek  dogodek pull_request (GITHUB_EVENT_PATH)
//     --oznake   oznake tudi zapiše (REST, GITHUB_TOKEN ali GH_TOKEN, GITHUB_REPOSITORY); brez tega samo izpiše, kaj bi spremenil
//     --github   napake in opozorila tudi kot opombe GitHuba (::error, ::warning)
// Izhod 1, če je kaj napak; opozorila izhoda ne spremenijo.
'use strict';
const fs = require('fs');

const RACUNI = ['jure.kopac26', 'partyslo', 'biketraveler', 'croatiadata'];
const PREDPONA = 'v-delu:';

// prva vrstica »Lastnik: …« (tudi **Lastnik:**, - Lastnik:, > Lastnik:); vrne besedilo za dvopičjem ali null
function vrsticaLastnik(opis) {
  for (const v of String(opis || '').split(/\r?\n/)) {
    const m = /^\s*(?:[-*>]\s*)?(?:\*\*|__)?Lastnik(?:\*\*|__)?\s*:(?:\*\*|__)?\s*(.*)$/i.exec(v);
    if (m) return m[1].trim();
  }
  return null;
}
// račun z začetka vrstice Lastnik (brez **, `, @); '' za prazno ali nadomestni <račun>
function racunIz(besedilo) {
  if (besedilo == null) return null;
  const b = besedilo.split(/\s+/)[0] || '';
  if (/^<.*>?$/.test(b)) return '';
  return b.replace(/^[*_`@]+|[*_`,;:.]+$/g, '').toLowerCase();
}
// »Predaja« kot naslov (## Predaja), krepko (**Predaja**) ali vrstica »Predaja: …«
const imaPredajo = (opis) => /^\s*(?:#{1,6}\s*|[-*>]\s*)?(?:\*\*|__)?Predaja\b/im.test(String(opis || ''));

// preveri opis: { racun, napake, opozorila }; racun je znan račun ali null
function preveri(opis, osnutek) {
  const napake = [], opozorila = [], kam = osnutek ? opozorila : napake, lastnik = vrsticaLastnik(opis), r = racunIz(lastnik);
  let racun = null;
  if (lastnik == null) kam.push('v opisu ni vrstice »Lastnik: <račun> (O-…)« (predloga .github/pull_request_template.md)');
  else if (!r) kam.push('vrstica »Lastnik:« nima računa (namesto <račun> napiši enega od: ' + RACUNI.join(', ') + ')');
  else if (!RACUNI.includes(r)) opozorila.push(`neznan račun »${r}« v vrstici »Lastnik:« (znani: ${RACUNI.join(', ')}); oznak v-delu ne spremenim`);
  else racun = r;
  if (!imaPredajo(opis)) kam.push('v opisu ni razdelka »Predaja« (narejeno, testi, kaj ostane; predloga .github/pull_request_template.md)');
  return { racun, napake, opozorila };
}
// katere oznake dodati in odstraniti za račun (null: nič)
function oznake(trenutne, racun) {
  const imena = (trenutne || []).map(o => typeof o === 'string' ? o : o.name), prava = PREDPONA + racun;
  if (!racun) return { dodaj: [], odstrani: [] };
  return { dodaj: imena.includes(prava) ? [] : [prava], odstrani: imena.filter(o => o.startsWith(PREDPONA) && o !== prava) };
}

async function zapisi(repo, st, sprememba, token) {
  const api = (pot, metoda, telo) => fetch('https://api.github.com/repos/' + repo + pot, {
    method: metoda, body: telo && JSON.stringify(telo),
    headers: { authorization: 'Bearer ' + token, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'opis-pr' },
  });
  for (const o of sprememba.odstrani) {
    const r = await api(`/issues/${st}/labels/${encodeURIComponent(o)}`, 'DELETE');
    if (!r.ok && r.status !== 404) throw new Error(`odstranitev oznake ${o}: ${r.status} ${await r.text()}`);
  }
  if (sprememba.dodaj.length) {
    const r = await api(`/issues/${st}/labels`, 'POST', { labels: sprememba.dodaj });
    if (!r.ok) throw new Error(`dodajanje oznake ${sprememba.dodaj.join(', ')}: ${r.status} ${await r.text()}`);
  }
}

async function main(argv) {
  const opt = { dogodek: null, oznake: false, github: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--dogodek') opt.dogodek = argv[++i];
    else if (argv[i] === '--oznake') opt.oznake = true;
    else if (argv[i] === '--github') opt.github = true;
    else { console.error('neznan argument: ' + argv[i]); return 2; }
  }
  if (!opt.dogodek) { console.error('uporaba: node tools/opis-pr.js --dogodek <event.json> [--oznake] [--github]'); return 2; }
  const pr = (JSON.parse(fs.readFileSync(opt.dogodek, 'utf8')) || {}).pull_request;
  if (!pr) { console.error('dogodek nima pull_request'); return 2; }
  const izid = preveri(pr.body, !!pr.draft), sprememba = oznake(pr.labels, izid.racun);
  console.log(`pull request #${pr.number}${pr.draft ? ' (osnutek)' : ''}: lastnik ${izid.racun || '—'}`);
  for (const n of izid.napake) { console.log('NAPAKA: ' + n); if (opt.github) console.log('::error title=Opis PR::' + n); }
  for (const n of izid.opozorila) { console.log('opozorilo: ' + n); if (opt.github) console.log('::warning title=Opis PR::' + n); }
  if (sprememba.dodaj.length || sprememba.odstrani.length) {
    console.log(`oznake: dodaj ${sprememba.dodaj.join(', ') || '—'}; odstrani ${sprememba.odstrani.join(', ') || '—'}${opt.oznake ? '' : ' (brez --oznake samo izpis)'}`);
    if (opt.oznake) {
      const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN, repo = process.env.GITHUB_REPOSITORY;
      if (!token || !repo) { console.error('--oznake potrebuje GITHUB_TOKEN (ali GH_TOKEN) in GITHUB_REPOSITORY'); return 2; }
      await zapisi(repo, pr.number, sprememba, token);
    }
  } else if (izid.racun) console.log(`oznake: ${PREDPONA}${izid.racun} je že edina oznaka v-delu`);
  if (opt.github && process.env.GITHUB_STEP_SUMMARY) {
    const vrste = [`### Opis PR #${pr.number}`, `- lastnik: ${izid.racun || '—'}`, ...izid.napake.map(n => '- ❌ ' + n), ...izid.opozorila.map(n => '- ⚠️ ' + n)];
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, vrste.join('\n') + '\n');
  }
  return izid.napake.length ? 1 : 0;
}

module.exports = { RACUNI, vrsticaLastnik, racunIz, imaPredajo, preveri, oznake };
if (require.main === module) main(process.argv.slice(2)).then(k => { process.exitCode = k; }, e => { console.error(e.message || e); process.exitCode = 1; });
