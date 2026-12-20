#!/usr/bin/env node
// Build the MacKeyboard layout APK. Default layout is the recommended
// custom variant: layout/oppo-pad-mac-layout-custom.kcm.
//
// The APK is a standard Android keyboard-layout package: a receiver that
// answers QUERY_KEYBOARD_LAYOUTS plus the .kcm file as a raw resource.
// Packaging and signing reuse the open-source ExKeyMo static builder
// (https://github.com/ris58h/exkeymo, Unlicense), which is not vendored
// here. Clone it first and point EXKEYMO_DIR at the checkout:
//
//   git clone https://github.com/ris58h/exkeymo
//   EXKEYMO_DIR=./exkeymo node build/build-apk.mjs
//
// How it works: take ExKeyMo's one-layout template APK, replace its
// res/Q2.kcm with our layout, and re-sign with ExKeyMo's generic v1
// (JAR) signature. The result declares no permissions and contains no
// executable logic (only generated BuildConfig/R classes). Because the
// signing certificate is generic (all fields "Unknown"), Android may
// show an unknown-source / Play Protect prompt at install time.
//
// Default output: dist/OPPO-Pad-Mac-Keyboard-Custom.apk
// Optional args: node build/build-apk.mjs [layout.kcm] [output.apk]

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (!process.env.EXKEYMO_DIR) {
  console.error('Set EXKEYMO_DIR to a checkout of https://github.com/ris58h/exkeymo');
  process.exit(1);
}
const exkeymo = resolve(process.env.EXKEYMO_DIR);

const { unzip, zip } = await import(pathToFileURL(join(exkeymo, 'js/zip.js')));
const { signV1 } = await import(pathToFileURL(join(exkeymo, 'js/signer.js')));

const layoutPath = process.argv[2]
  ? resolve(process.argv[2])
  : join(root, 'layout/oppo-pad-mac-layout-custom.kcm');
const kcm = readFileSync(layoutPath, 'utf8');
const template = new Uint8Array(
  readFileSync(join(exkeymo, 'assets/app-oneLayout-release-unsigned.apk'))
);
const entries = await unzip(template);
if (!entries.some((e) => e.name === 'res/Q2.kcm')) {
  console.error('Template APK has no res/Q2.kcm; ExKeyMo layout may have changed.');
  process.exit(1);
}
const patched = entries.map((e) =>
  e.name === 'res/Q2.kcm' ? { name: e.name, data: new TextEncoder().encode(kcm) } : e
);
const cert = readFileSync(join(exkeymo, 'assets/cert.pem'), 'utf8');
const key = readFileSync(join(exkeymo, 'assets/key.pem'), 'utf8');
const apk = await zip([...(await signV1(patched, cert, key)), ...patched]);

mkdirSync(join(root, 'dist'), { recursive: true });
const out = process.argv[3]
  ? resolve(process.argv[3])
  : join(root, 'dist/OPPO-Pad-Mac-Keyboard-Custom.apk');
writeFileSync(out, apk);
console.log(`Wrote ${out} (${apk.length} bytes)`);
