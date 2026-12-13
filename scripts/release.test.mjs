// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// node --test scripts/release.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { read } from './release.mjs';

const at = (f) => readFileSync(new URL(`../examples/release/${f}`, import.meta.url), 'utf8');
const sums = at('SHA256SUMS');
const files = () => JSON.parse(at('files.json'));
const fails = (s, f, text) => assert.ok(read(s, f).problems.some((p) => p.includes(text)), `no "${text}" in ${read(s, f).problems}`);

test('the example is read whole', () => {
  const { problems, data } = read(sums, files(), true);
  assert.deepEqual(problems, []);
  assert.equal(data.version, '1.0.0-example');
  assert.equal(data.signed, true);
  assert.deepEqual(data.targets.map((t) => [t.id, t.kit.length, t.runtime.length]), [
    ['macos-universal', 1, 1], ['linux-x86_64', 3, 3], ['linux-arm64', 3, 3],
    ['linux-x86_64-musl', 2, 2], ['linux-arm64-musl', 2, 2], ['windows-x86_64', 2, 2], ['windows-arm64', 2, 2]]);
});
test('src/data/release.json is what the script writes, when it is the example', () => {
  const now = JSON.parse(readFileSync(new URL('../src/data/release.json', import.meta.url), 'utf8'));
  if (now.example) assert.deepEqual(now, read(sums, files(), true).data);
});
test('the names are not known in advance', () => {
  const other = (s) => s.replace(/\bkoloq(?=[-_])/g, 'other');
  const { problems, data } = read(other(sums), JSON.parse(other(at('files.json'))));
  assert.deepEqual(problems, []);
  assert.equal(data.targets[0].runtime[0].name, 'other-runtime-1.0.0-example-macos-universal.tar.gz');
  assert.equal(data.common[0].name, 'other-docs-1.0.0-example.tar.gz');
});
test('the .deb names are read, two per product, the version without a tilde', () => {
  const t = read(sums, files()).data.targets.find((x) => x.id === 'linux-x86_64');
  assert.deepEqual(t.kit.filter((f) => f.kind === 'deb').map((f) => f.name), ['koloq_1.0.0-example_amd64.deb', 'koloq-1.0.0-example_amd64.deb']);
  assert.deepEqual(t.runtime.filter((f) => f.kind === 'deb').map((f) => f.name), ['koloq-runtime_1.0.0-example_amd64.deb', 'koloq-runtime-1.0.0-example_amd64.deb']);
});
test('a musl archive and an .apk are Alpine\'s, not those of glibc', () => {
  const { targets, apkKey } = read(sums, files()).data;
  const names = (id, product) => targets.find((t) => t.id === id)[product].map((f) => f.name);
  assert.deepEqual(names('linux-arm64-musl', 'kit'), ['koloq-1.0.0-example-linux-arm64-musl.tar.gz', 'koloq-1.0.0_example_p0-r0.aarch64.apk']);
  assert.deepEqual(names('linux-x86_64-musl', 'runtime'), ['koloq-runtime-1.0.0-example-linux-x86_64-musl.tar.gz', 'koloq-runtime-1.0.0_example_p0-r0.x86_64.apk']);
  assert.ok(names('linux-x86_64', 'kit').every((n) => !/musl|apk/.test(n)));
  assert.equal(apkKey.name, 'koloq-packages.rsa.pub');
});
test('the build in a package\'s name is the release\'s, and is not its version', () => {
  const named = (b) => (s) => s.replace(/(1\.0\.0-example)(_(?:amd64|arm64)\.deb)/g, `$1.${b}$2`);
  const { problems, data } = read(named('b0')(sums), JSON.parse(named('b0')(at('files.json'))));
  assert.deepEqual(problems, []);
  assert.equal(data.version, '1.0.0-example');
  fails(named('b1')(sums), JSON.parse(named('b1')(at('files.json'))), 'build b1, not b0');
  const apk = (s) => s.replaceAll('_example_p0-', '_example_p1-');
  fails(apk(sums), JSON.parse(apk(at('files.json'))), 'build b1, not b0');
});
test('an apk version is read as the release writes it', () => {
  const rc = (s) => s.replaceAll('1.0.0-example', '1.0.0-rc.2').replaceAll('1.0.0_example', '1.0.0_rc2');
  const { problems, data } = read(rc(sums), JSON.parse(rc(at('files.json'))));
  assert.deepEqual(problems, []);
  assert.equal(data.version, '1.0.0-rc.2');
});
test('Alpine packages without their key are refused', () => {
  const f = files();
  f.assets = f.assets.filter((a) => a.name !== 'koloq-packages.rsa.pub');
  fails(sums.split('\n').filter((l) => !l.includes('rsa.pub')).join('\n'), f, 'the key of the Alpine packages');
});
test('a .deb named with a tilde is not one of the release', () => {
  const tilde = (s) => s.replaceAll('koloq_1.0.0-example_amd64.deb', 'koloq_1.0.0~example_amd64.deb');
  fails(tilde(sums), JSON.parse(tilde(at('files.json'))), 'linux-x86_64, kit: 1 deb, 2 expected');
});
test('the docs and the SBOM are for every system', () => {
  assert.deepEqual(read(sums, files()).data.common.map((f) => [f.kind, f.name]),
    [['docs', 'koloq-docs-1.0.0-example.tar.gz'], ['sbom', 'koloq-1.0.0-example.spdx.json']]);
  const name = 'koloq-docs-1.0.0-example.tar.gz';
  const f = files();
  f.assets = f.assets.filter((a) => a.name !== name);
  fails(sums.split('\n').filter((l) => !l.includes(name)).join('\n'), f, 'every system: 0 docs');
});
test('a version with a suffix is a pre-release, 1.0.0 is not', () => {
  assert.equal(read(sums, files()).data.pre, true);
  const stable = (s) => s.replaceAll('1.0.0-example', '1.0.0').replaceAll('1.0.0_example', '1.0.0');
  const { problems, data } = read(stable(sums), JSON.parse(stable(at('files.json'))));
  assert.deepEqual(problems, []);
  assert.equal(data.pre, false);
});
test('a draft is refused', () => fails(sums, { ...files(), isDraft: true }, 'is a draft'));
test('a file without its sum is refused', () => fails(sums.split('\n').slice(1).join('\n'), files(), 'no sum'));
test('a sum without its file is refused', () => {
  const f = files();
  f.assets.shift();
  fails(sums, f, 'not in the release');
});
test('a missing archive is refused', () => {
  const name = 'koloq-runtime-1.0.0-example-linux-arm64.tar.gz';
  const f = files();
  f.assets = f.assets.filter((a) => a.name !== name);
  fails(sums.split('\n').filter((l) => !l.includes(name)).join('\n'), f, 'linux-arm64, runtime: 0 archive');
});
test('two versions are refused', () => fails(sums.replace('koloq-1.0.0-example-macos', 'koloq-1.0.1-macos'), files(), 'one version'));
test('a line that is not a sum is refused', () => fails(`${sums}\nabc  x`, files(), 'not a sum'));
