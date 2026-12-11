#!/usr/bin/env node
// Assembles the offline OTA bundle (dist-ota/) with SHA-256 manifest.json
// and optionally syncs it into android/app/src/main/assets/www/ for APK packaging.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'dist-ota');
const ANDROID_WWW = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'www');

const FILES_TO_PACKAGE = [
  'index.html',
  'leo/leo-snowy-flight.html',
  'leo/leo-printables.html',
  'romi/romi-math-kingdom.html',
  'romi/romi-printables.html',
];

function sha256File(absPath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(absPath));
  return hash.digest('hex');
}

function defaultVersion() {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`;
  const sha = (process.env.GITHUB_SHA || 'local').slice(0, 7);
  return `${ymd}-${sha}`;
}

const args = new Set(process.argv.slice(2));
const copyAndroid = args.has('--copy-android');
const versionArg = [...args].find((a) => a.startsWith('--version='));
const version = versionArg ? versionArg.split('=')[1] : (process.env.OTA_VERSION || defaultVersion());

// Verify all source bundles exist
for (const rel of FILES_TO_PACKAGE) {
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) {
    console.error(`ERROR: Missing built bundle ${src}. Build leo and romi first!`);
    process.exit(1);
  }
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const manifestFiles = {};
for (const rel of FILES_TO_PACKAGE) {
  const src = path.join(ROOT, rel);
  const dst = path.join(OUT_DIR, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  const stat = fs.statSync(dst);
  manifestFiles[rel] = {
    sha256: sha256File(dst),
    bytes: stat.size,
  };
}

const manifest = {
  version,
  builtAt: new Date().toISOString(),
  files: manifestFiles,
};

fs.writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '', 'utf8');

if (copyAndroid) {
  fs.rmSync(ANDROID_WWW, { recursive: true, force: true });
  fs.mkdirSync(ANDROID_WWW, { recursive: true });
  for (const rel of [...FILES_TO_PACKAGE, 'manifest.json']) {
    const src = path.join(OUT_DIR, rel);
    const dst = path.join(ANDROID_WWW, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
  console.log(`Synced OTA bundle into ${ANDROID_WWW}`);
}

console.log(`Built OTA bundle v${version} (${Object.keys(manifestFiles).length} files):`);
for (const [k, v] of Object.entries(manifestFiles)) {
  console.log(`  - ${k} (${Math.round(v.bytes / 1024)} KB, sha256=${v.sha256.slice(0, 12)}...)`);
}
