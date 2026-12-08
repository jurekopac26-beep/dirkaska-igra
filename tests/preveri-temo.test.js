// tools/preveri-temo.mjs --prevzemi: the claim of a task in docs/delo.md (O-8-7, points 3 and 5), on a temp copy of the list, no network.
// A free task claimed (state »v delu <date>«, the account, out of the reserve), a second claim of it refused, another account's task
// refused unless it is in the reserve, the next own task offered, the reserve's first task when the own queue is empty or blocked,
// and --prevzemi without --racun (exit 2). (The real docs/delo.md is not read: a claim changes it often, KODA_MD.)
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');

const TOOL = path.join(__dirname, '..', 'tools', 'preveri-temo.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'preveri-temo-'));
const DELO = path.join(dir, 'delo.md');
const env = { ...process.env, DELO_MD: DELO, PREVERI_TEMO_BREZ_GH: '1' };
const tool = (...a) => spawnSync(process.execPath, [TOOL, ...a], { encoding: 'utf8', env });
const SEZNAM = `# Delo

## Naloge

| Id | Naloga | Ocena ur | Račun | Stanje | PR |
|---|---|---|---|---|---|
| alfa | Dodelava: Alfa | 6 | partyslo | prosto | — |
| beta | Dodelava: Beta | 4 | partyslo | prosto | — |
| gama | Dodelava: Gama | 8 | croatiadata | prosto | — |
| delta | Dodelava: Delta | 3 | croatiadata | prosto | — |
| eps | Dodelava: Eps | 2 | biketraveler | v delu | #9 |

## Rezerva

| Id | Naloga | Ocena ur | Prej račun |
|---|---|---|---|
| gama | Dodelava: Gama | 8 | croatiadata |
| alfa | Dodelava: Alfa | 6 | partyslo |
`;
const vrstica = (id) => fs.readFileSync(DELO, 'utf8').split('\n').find(l => l.startsWith(`| ${id} |`));

(async () => {
  try {
    const M = await import('file://' + TOOL);
    fs.writeFileSync(DELO, SEZNAM);

    // pure helpers
    const d = M.beriDelo(SEZNAM);
    assert.deepStrictEqual(d.naloge.map(n => n.id), ['alfa', 'beta', 'gama', 'delta', 'eps']);
    assert.deepStrictEqual(d.rezerva.map(n => n.id), ['gama', 'alfa']);
    assert.strictEqual(M.naslednja(SEZNAM, 'partyslo', 'alfa').id, 'beta');
    assert.deepStrictEqual([M.naslednja(SEZNAM, 'biketraveler').vir, M.naslednja(SEZNAM, 'biketraveler').id], ['rezerva', 'gama']);
    assert.ok(/^\d{1,2}\. \d{1,2}\.$/.test(M.danes()), M.danes());
    assert.throws(() => M.prevzemi(SEZNAM, 'eps', 'partyslo', '8. 12.'), /v delu/);
    assert.throws(() => M.prevzemi(SEZNAM, 'nic', 'partyslo', '8. 12.'), /ni v docs\/delo\.md/);

    // a free own task: claimed, out of the reserve
    let r = tool('alfa', '--racun', 'partyslo', '--prevzemi');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    assert.ok(/Prevzeto: alfa → partyslo/.test(r.stdout), r.stdout);
    assert.ok(/^\| alfa \| Dodelava: Alfa \| 6 \| partyslo \| v delu \d{1,2}\. \d{1,2}\. \| — \|$/.test(vrstica('alfa')), vrstica('alfa'));
    assert.deepStrictEqual(M.beriDelo(fs.readFileSync(DELO, 'utf8')).rezerva.map(n => n.id), ['gama']);

    // the second claim of the same task: refused, the list unchanged, the next own task offered
    const prej = fs.readFileSync(DELO, 'utf8');
    r = tool('alfa', '--racun', 'croatiadata', '--prevzemi');
    assert.strictEqual(r.status, 1, r.stdout);
    assert.ok(/NE ZAČNI/.test(r.stdout) && /v delu/.test(r.stdout), r.stdout);
    assert.ok(/Naslednja naloga računa croatiadata: gama/.test(r.stdout), r.stdout);
    assert.strictEqual(fs.readFileSync(DELO, 'utf8'), prej);
    r = tool('alfa', '--racun', 'partyslo', '--prevzemi');
    assert.strictEqual(r.status, 1, r.stdout);

    // another account's task, not in the reserve: refused; in the reserve: claimed by the account that takes it
    r = tool('delta', '--racun', 'partyslo', '--prevzemi');
    assert.strictEqual(r.status, 1, r.stdout);
    assert.ok(/dodeljena računu croatiadata/.test(r.stdout), r.stdout);
    assert.ok(/Naslednja naloga računa partyslo: beta/.test(r.stdout), r.stdout);
    r = tool('gama', '--racun', 'biketraveler', '--prevzemi');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    assert.ok(/\| biketraveler \| v delu /.test(vrstica('gama')), vrstica('gama'));

    // the own queue blocked (its only task in work), the reserve empty: told to ask the Matej session
    r = tool('eps', '--racun', 'biketraveler');
    assert.strictEqual(r.status, 1, r.stdout);
    assert.ok(/Ni proste naloge/.test(r.stdout), r.stdout);
    // the own queue blocked, a task left in the reserve: the reserve's first offered
    fs.writeFileSync(DELO, SEZNAM);
    r = tool('eps', '--racun', 'biketraveler', '--prevzemi');
    assert.strictEqual(r.status, 1, r.stdout);
    assert.ok(/Lastna vrsta je prazna ali blokirana\. Iz rezerve: gama/.test(r.stdout), r.stdout);

    // a check without --prevzemi writes nothing; --prevzemi without --racun is a usage error
    r = tool('beta', '--racun', 'partyslo');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    assert.strictEqual(fs.readFileSync(DELO, 'utf8'), SEZNAM);
    r = tool('beta', '--prevzemi');
    assert.strictEqual(r.status, 2);

    // docs/dodelava-prog.md: »Račun« by header name, not by position (tables have a »Rok« column and different widths)
    const DOD = `| Proga | Vrzeli | Ocena | Odprti PR | Račun | Rok |
|---|---|---|---|---|---|
| Kraj A (\`ka\`) | 3 | 2/5 | — | croatiadata (8. 12.) | 15. 12. |
| Kraj B (\`kb\`) | 1 | 4/5 | #5 |  | 20. 12. |

Besedilo.

| Proga | Odprti PR | Račun | Rok |
|---|---|---|---|
| Kraj C (\`kc\`) | — | partyslo | 18. 12. |
`;
    assert.strictEqual(M.lastnikProge(DOD, 'ka'), 'croatiadata (8. 12.)');
    assert.strictEqual(M.lastnikProge(DOD, 'kb'), '');
    assert.strictEqual(M.lastnikProge(DOD, 'kc'), 'partyslo');
    assert.strictEqual(M.lastnikProge(DOD, 'kx'), null);
    const DODP = path.join(dir, 'dodelava.md');
    fs.writeFileSync(DODP, DOD);
    const tool2 = (...a) => spawnSync(process.execPath, [TOOL, ...a], { encoding: 'utf8', env: { ...env, DODELAVA_MD: DODP } });
    r = tool2('kc', '--racun', 'partyslo');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    assert.ok(/Lastnik proge: partyslo/.test(r.stdout), r.stdout);
    r = tool2('ka', '--racun', 'croatiadata');
    assert.strictEqual(r.status, 0, r.stdout + r.stderr);
    r = tool2('ka', '--racun', 'partyslo');
    assert.strictEqual(r.status, 1, r.stdout);
    assert.ok(/dodeljena računu croatiadata/.test(r.stdout + r.stderr), r.stdout);

    // open PR: own v-delu label is a warning, another account's label (or a commit in 24 h) an obstacle
    assert.strictEqual(M.presodiPR(['v-delu:partyslo'], 2, 'partyslo'), 'opozorilo');
    assert.strictEqual(M.presodiPR(['v-delu:partyslo', 'proge'], 100, 'partyslo'), 'opozorilo');
    assert.strictEqual(M.presodiPR(['v-delu:croatiadata'], 100, 'partyslo'), 'ovira');
    assert.strictEqual(M.presodiPR(['v-delu:partyslo', 'v-delu:croatiadata'], 100, 'partyslo'), 'ovira');
    assert.strictEqual(M.presodiPR(['v-delu:partyslo'], 100, ''), 'ovira');
    assert.strictEqual(M.presodiPR([], 3, 'partyslo'), 'ovira');
    assert.strictEqual(M.presodiPR([], 100, 'partyslo'), null);

    console.log('OK preveri-temo');
  } catch (e) { console.error(e); process.exitCode = 1; }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
})();
