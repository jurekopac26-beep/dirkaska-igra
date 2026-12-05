#!/usr/bin/env node
// Pripravi Android (Capacitor) iz obstoječe spletne igre. Igre ne spreminja.
// 1) prekopira igro v www/ (brez sw.js, map in glasbe),
// 2) npx cap sync android,
// 3) prekopira assets/maps in assets/music v paket sredstev android/mediji
//    (namestitveni paket »install-time«, ker je osnovni modul AAB omejen na ~200 MB).
// Uporaba: node tools/android.mjs [--brez-sync]
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const koren = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(koren, 'www');
const VELIKE = ['maps', 'music'];
const DATOTEKE = ['index.html', 'garaza.html', 'temni-nacin.html', 'zasebnost.html', 'privacy.html', 'manifest.webmanifest'];
const MAPE = ['css', 'js', 'fonts', 'icons'];

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });
for (const f of DATOTEKE) if (existsSync(join(koren, f))) cpSync(join(koren, f), join(www, f));
for (const m of MAPE) cpSync(join(koren, m), join(www, m), { recursive: true });
mkdirSync(join(www, 'assets'));
for (const m of readdirSync(join(koren, 'assets'))) {
  if (!VELIKE.includes(m)) cpSync(join(koren, 'assets', m), join(www, 'assets', m), { recursive: true });
}
console.log('www/ pripravljen (brez sw.js, map in glasbe)');

if (!process.argv.includes('--brez-sync')) {
  execSync('npx cap sync android', { cwd: koren, stdio: 'inherit' });
}

const paket = join(koren, 'android', 'mediji', 'src', 'main', 'assets', 'public', 'assets');
rmSync(join(koren, 'android', 'mediji', 'src', 'main', 'assets'), { recursive: true, force: true });
mkdirSync(paket, { recursive: true });
for (const m of VELIKE) cpSync(join(koren, 'assets', m), join(paket, m), { recursive: true });
console.log('android/mediji: zemljevidi in glasba v paketu sredstev');
