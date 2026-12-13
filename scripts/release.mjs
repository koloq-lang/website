// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Writes src/data/release.json, what the Download page shows, from a release's files: its
// SHA256SUMS, and the list of its files with their sizes.
//   gh release download <tag> -R koloq-lang/koloq -p SHA256SUMS
//   gh release view <tag> -R koloq-lang/koloq --json tagName,isDraft,assets > files.json
//   node scripts/release.mjs SHA256SUMS files.json > src/data/release.json
// The names are read, not known: <name>[-runtime]-<version>-<target>.<tar.gz|zip|msi>,
// the Debian packages <name>[-runtime]{-,_}<version>[.b<N>]_<arch>.deb, the Alpine ones
// <name>[-runtime]-<apk version>-r<N>.<arch>.apk (1.0.0_rc2_p36 is 1.0.0-rc.2, build b36) with
// the key that signs them, <name>-packages.rsa.pub, and for every system
// <name>-docs-<version>.tar.gz and the SBOM <name>-<version>.spdx.json. A version with a suffix
// (-rc.1) is a pre-release. A draft, a file without its sum, a sum without its file, two
// versions, a package of another build or a missing file fails.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const TARGETS = {
  'macos-universal': { system: 'macOS', cpu: 'Apple silicon and Intel', ext: 'tar.gz' },
  'linux-x86_64': { system: 'Linux', cpu: 'x86_64', ext: 'tar.gz', deb: 'amd64' },
  'linux-arm64': { system: 'Linux', cpu: 'arm64', ext: 'tar.gz', deb: 'arm64' },
  'linux-x86_64-musl': { system: 'Alpine Linux', cpu: 'x86_64', ext: 'tar.gz', apk: 'x86_64' },
  'linux-arm64-musl': { system: 'Alpine Linux', cpu: 'arm64', ext: 'tar.gz', apk: 'aarch64' },
  'windows-x86_64': { system: 'Windows', cpu: 'x64', ext: 'zip', msi: true },
  'windows-arm64': { system: 'Windows', cpu: 'arm64', ext: 'zip', msi: true },
};
const ARCHIVE = new RegExp(`^[a-z]+(-runtime)?-(\\d.*)-(${Object.keys(TARGETS).join('|')})\\.(tar\\.gz|zip|msi)$`);
const DEB = /^[a-z]+(-runtime)?[-_](\d[^_~]*?)(?:\.(b\d+))?_(amd64|arm64)\.deb$/;
const APK = /^[a-z]+(-runtime)?-(\d[\d.]*)(?:_([a-z]+)(\d*))??(?:_p(\d+))?-r\d+\.(x86_64|aarch64)\.apk$/;
const APK_KEY = /^[a-z]+-packages\.rsa\.pub$/;
const COMMON = [['docs', /^[a-z]+-docs-(\d.*)\.tar\.gz$/], ['sbom', /^[a-z]+-(\d.*)\.spdx\.json$/]];

// <sums> the text of SHA256SUMS, <release> gh's JSON; example: a made-up release.
export function read(sums, release, example = false) {
  const problems = [];
  if (release.isDraft) problems.push(`${release.tagName} is a draft`);
  const sum = new Map(sums.trim().split('\n').map((l) => {
    const m = /^([0-9a-f]{64}) [ *](.+)$/.exec(l.trim());
    if (!m) problems.push(`SHA256SUMS: not a sum: ${l}`);
    return m ? [m[2], m[1]] : [l, ''];
  }));
  const signed = release.assets.some((a) => a.name === 'SHA256SUMS.minisig');
  const size = new Map(release.assets.filter((a) => !/^SHA256SUMS(\.minisig)?$/.test(a.name)).map((a) => [a.name, a.size]));
  for (const n of size.keys()) if (!sum.has(n)) problems.push(`${n}: no sum in SHA256SUMS`);
  for (const n of sum.keys()) if (!size.has(n)) problems.push(`${n}: in SHA256SUMS, not in the release`);

  const targets = Object.entries(TARGETS).map(([id, t]) => ({ id, system: t.system, cpu: t.cpu, kit: [], runtime: [] }));
  const of = (id) => targets.find((t) => t.id === id);
  const versions = new Set();
  const common = [];
  let apkKey = null;
  const built = (name, build) => { if (build && build !== release.tagName) problems.push(`${name}: build ${build}, not ${release.tagName}`); };
  for (const [name, sha256] of sum) {
    const file = { name, size: size.get(name), sha256 };
    let m = ARCHIVE.exec(name);
    if (m) {
      versions.add(m[2]);
      of(m[3])[m[1] ? 'runtime' : 'kit'].push({ kind: m[4] === 'msi' ? 'msi' : 'archive', ...file });
    } else if ((m = DEB.exec(name))) {
      versions.add(m[2]);
      built(name, m[3]);
      const id = Object.keys(TARGETS).find((k) => TARGETS[k].deb === m[4]);
      of(id)[m[1] ? 'runtime' : 'kit'].push({ kind: 'deb', ...file });
    } else if ((m = APK.exec(name))) {
      versions.add(m[2] + (m[3] ? `-${m[3]}${m[4] && `.${m[4]}`}` : ''));
      built(name, m[5] && `b${m[5]}`);
      const id = Object.keys(TARGETS).find((k) => TARGETS[k].apk === m[6]);
      of(id)[m[1] ? 'runtime' : 'kit'].push({ kind: 'apk', ...file });
    } else if (APK_KEY.test(name)) {
      apkKey = file;
    } else {
      for (const [kind, re] of COMMON) if ((m = re.exec(name))) { versions.add(m[1]); common.push({ kind, ...file }); }
    }
  }
  if (versions.size !== 1) problems.push(`one version expected, found: ${[...versions].join(', ') || 'none'}`);
  const order = ['archive', 'deb', 'apk', 'msi'];
  for (const t of targets) for (const product of ['kit', 'runtime']) {
    t[product].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.name.localeCompare(b.name));
    const want = { archive: 1, deb: TARGETS[t.id].deb ? 2 : 0, apk: TARGETS[t.id].apk ? 1 : 0, msi: TARGETS[t.id].msi ? 1 : 0 };
    for (const [kind, n] of Object.entries(want)) {
      const got = t[product].filter((f) => f.kind === kind).length;
      if (got !== n) problems.push(`${t.id}, ${product}: ${got} ${kind}, ${n} expected`);
    }
  }
  if (!apkKey) problems.push('the key of the Alpine packages: 0, 1 expected');
  common.sort((a, b) => COMMON.findIndex(([k]) => k === a.kind) - COMMON.findIndex(([k]) => k === b.kind));
  for (const [kind] of COMMON) {
    const got = common.filter((f) => f.kind === kind).length;
    if (got !== 1) problems.push(`every system: ${got} ${kind}, 1 expected`);
  }
  const version = [...versions][0];
  return { problems, data: { example, tag: release.tagName, version, pre: /-/.test(version ?? ''), signed, targets, apkKey, common } };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const example = args.includes('--example');
  const [sums, files] = args.filter((a) => a !== '--example');
  if (!sums || !files) { console.error('usage: node scripts/release.mjs [--example] <SHA256SUMS> <files.json>'); process.exit(2); }
  const { problems, data } = read(readFileSync(sums, 'utf8'), JSON.parse(readFileSync(files, 'utf8')), example);
  for (const p of problems) console.error(p);
  if (problems.length) process.exit(1);
  console.log(JSON.stringify(data, null, 2));
}
