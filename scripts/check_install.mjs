// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Checks that what the Install page says is in the installers' sources at a ref: the
// commands (src/data/install.json), the options, what the runtime holds, the project's key.
// The archives' names are not there: the Download page reads them from a release.
// With a checkout of the VS Code extension and its ref, also that its package.json is the
// extension the page names (the .vsix, its tag): it lives in its own repository.
//   node scripts/check_install.mjs <checkout of the toolchain> <ref> [<checkout of vscode-koloq> <ref>]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const [repo, ref, vscodeRepo, vscodeRef] = process.argv.slice(2);
if (!repo || !ref) { console.error('usage: node scripts/check_install.mjs <checkout> <ref>'); process.exit(2); }
const git = (path) => execFileSync('git', ['-C', repo, 'show', `${ref}:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
// The toolchain's layout changed (install/ and build/ were under impl/): an older ref keeps the old paths.
const older = { 'install/': 'impl/install/', 'build/': 'impl/build/' };
const show = (path) => {
  try { return git(path); } catch (e) {
    const prefix = Object.keys(older).find((p) => path.startsWith(p));
    if (!prefix) throw e;
    return git(older[prefix] + path.slice(prefix.length));
  }
};
const d = JSON.parse(readFileSync(new URL('../src/data/install.json', import.meta.url)));
const expected = {
  'install/install.sh': [d.sh, d.publicKey, '--version', '--use', '--list', '--uninstall', '--require-signature',
    'macos-universal', 'linux-x86_64', 'linux-arm64', 'linux-x86_64-musl or linux-arm64-musl', '.koloq/toolchains/<version>+b<N>/', 'is renamed for its build first', 'or the version alone when one build of\nit is installed', 'minisign -V -q -P',
    '--runtime) RUNTIME=1', 'V="runtime-$V"', 'no build for', '--pre) PRE=1', '--pre installs the newest pre-release'],
  'install/install.ps1': [d.ps1, d.publicKey, '[scriptblock]::Create((irm https://koloq.org/install.ps1))',
    d.ps1Runtime.slice(0, -' -Runtime'.length), '[switch]$Runtime', '$V = "runtime-$V"', '-Version', '-Use', '-List', '-Uninstall', '~\\.koloq\\toolchains\\<version>+b<N>\\', 'is renamed for its build first', '~\\.koloq\\toolchain\\bin', 'windows-x86_64', 'windows-arm64', 'Windows PowerShell 5.1 or PowerShell 7', 'Get-FileHash -Algorithm SHA256', '[switch]$Pre'],
  'install/homebrew.sh': [d.brew, d.brewRuntime.replace('koloq-lang/tap/koloq-runtime', '(or koloq-lang/tap/koloq-runtime)').replace('brew install ', ''),
    'each formula conflicts with the other'],
  'install/scoop.sh': [d.scoopBucket, d.scoop, `(or ${d.scoopRuntime.split(' ').pop()})`, 'refuses to\n# install while the other app is installed'],
  'install/winget.sh': [d.winget, `(or ${d.wingetRuntime.split(' ').pop()})`, 'winget upgrade', 'each MSI refuses to install'],
  'install/deb.sh': ['koloq-<version>_<arch>.deb', 'koloq_<version>_<arch>.deb', 'write `+` as `.`: a GitHub release renames a `~`', '/usr/lib/koloq/<version>/',
    "<version> is the build's full name", "tr 'A-Z+_' 'a-z..'", 'koloq-runtime-<version>', 'other=koloq-runtime', 'Conflicts: $other'],
  'install/apk.sh': ['One package for each', 'each conflicts with the other', 'depends="!$other"', '<name>-<apkver>-r0.<arch>.apk'],
  'install/apk_release.sh': ['koloq-packages.rsa.pub', '/etc/apk/keys/', 'apk add $trust "$kit_apk"', 'apk add $trust "$runtime_apk"', 'apk del koloq', 'apk del koloq-runtime'],
  'install/msi.sh': ['msiexec /i <file> /qn', '%ProgramFiles%\\koloq\\<version>\\', 'runtime-<version> for the runtime', 'RUNTIME_UPGRADE_CODE='],
  '.github/workflows/release.yml': ["/koloq-1*.deb", "/koloq_*.deb", "/koloq-runtime*.deb", "purge -y 'koloq*'", "'/x'", 'glibc 2.31', 'macOS 12'],
  'build/dist.sh': ['bin/kqvm, bin/kqapp', 'A program carries its standard library, linked in: the runtime', 'holds only the data files unicode, datetime and locale read'],
  'koloq.pub': [d.publicKey],
};
let bad = 0;
for (const [path, texts] of Object.entries(expected)) {
  const source = show(path);
  for (const t of texts) if (!source.includes(t)) { console.error(`${path}: no ${JSON.stringify(t)}`); bad++; }
}
if (vscodeRepo) {
  const pkg = JSON.parse(execFileSync('git', ['-C', vscodeRepo, 'show', `${vscodeRef}:package.json`], { encoding: 'utf8' }));
  const want = { name: 'koloq-vscode', publisher: 'koloq', version: d.vscodeVersion };
  for (const [k, v] of Object.entries(want)) if (pkg[k] !== v) { console.error(`vscode-koloq package.json: ${k} is ${JSON.stringify(pkg[k])}, not ${JSON.stringify(v)}`); bad++; }
  if (d.vsix !== `${pkg.name}-${pkg.version}.vsix` || d.vsixTag !== `v${pkg.version}` || !d.code.endsWith(d.vsix)) { console.error('install.json: vsix, vsixTag or code do not follow the extension\'s name and version'); bad++; }
}
console.log(bad ? `${bad} problem(s)` : `install: ok (${ref})`);
process.exit(bad ? 1 : 0);
