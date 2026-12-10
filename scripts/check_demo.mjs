// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Compiles and runs each program of the Why page (examples/why, listed by src/data/demo.mjs)
// with the toolchain on the PATH, and compares what it prints with its .out, to the byte.
// The part shown is 5 to 15 lines, and every program and chapter is there.
//   node scripts/check_demo.mjs [<checkout of the toolchain> <ref>]
//   node scripts/check_demo.mjs --falsify   each result falsified: every program must fail
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { excerpt, filesOf, more, parts } from '../src/data/demo.mjs';

const args = process.argv.slice(2);
const falsify = args.includes('--falsify');
const [repo, ref] = args.filter((a) => a !== '--falsify');
const root = join(import.meta.dirname, '..', 'examples', 'why');
const all = readdirSync(root, { recursive: true }).map((f) => f.replaceAll('\\', '/'));
const work = mkdtempSync(join(tmpdir(), 'demo-'));
process.on('exit', () => rmSync(work, { recursive: true, force: true }));
const blocks = parts.flatMap(([, list]) => list);
const run = (cwd, cmd, ...a) => spawnSync(cmd, a, { cwd, encoding: 'utf8', timeout: 120000 });
let bad = 0, caught = 0;
const fail = (name, why) => { console.error(`FAIL ${name}: ${why}`); bad++; };

for (const f of all.filter((f) => f.endsWith('.out')))
  if (!blocks.some(([name]) => f === `${name}.out`)) fail(f, 'not on the page');
for (const f of all.filter((f) => f.endsWith('.kq')))
  if (!blocks.some(([name]) => f === `${name}.kq` || f.startsWith(`${name}/`))) fail(f, 'not on the page');

const hasChapter = (c) => spawnSync('git', ['-C', repo, 'cat-file', '-e', `${ref}:doc/lang/guide/${c}.md`]).status === 0;
if (repo) for (const [title, , c] of more) if (!hasChapter(c)) fail(title, `no chapter ${c}`);

for (const [name, , , chapters] of blocks) {
  const files = filesOf(name, all);
  if (!files.length || !existsSync(join(root, `${name}.out`))) { fail(name, 'no program or no .out'); continue; }
  const shown = files.map((f) => excerpt(readFileSync(join(root, f), 'utf8'))).join('\n').split('\n').filter((l) => l.trim());
  if (shown.length < 5 || shown.length > 15) fail(name, `${shown.length} lines shown`);
  const wide = shown.filter((l) => l.length > 94);
  if (wide.length) fail(name, `too wide: ${wide[0]}`);
  if (repo) for (const c of chapters) if (!hasChapter(c)) fail(name, `no chapter ${c}`);
  const dir = mkdtempSync(join(work, 'p-'));
  let failure = '';
  if (files.length === 1) cpSync(join(root, files[0]), join(dir, 'main.kq'));
  else {
    cpSync(join(root, name), dir, { recursive: true });
    for (const f of files.filter((f) => f.split('/').length === 3)) {
      const module = f.split('/')[1];
      const lib = run(dir, 'kqc', module, '-s', '.', '-d', '.', '-c', './cache', '--kqs', `${module}.kqs`, '--warn-doc', 'strict');
      if (lib.status !== 0 || /warning/.test(lib.stdout + lib.stderr)) failure = lib.stdout + lib.stderr;
    }
  }
  const built = failure ? null : run(dir, 'kqc', 'main.kq', '-s', '.', '-l', '.', '-d', '.', '-c', './cache', '--kqx', 'p.kqx');
  if (built && (built.status !== 0 || /warning|error/.test(built.stdout + built.stderr))) failure = built.stdout + built.stderr;
  if (failure) { fail(name, failure); continue; }
  const ran = run(dir, 'kqvm', 'p.kqx');
  let want = readFileSync(join(root, `${name}.out`), 'utf8');
  if (falsify) want = want.replace(/\w(?=\W*$)/, (c) => (c === 'x' ? 'y' : 'x'));
  if (ran.status === 0 && ran.stderr === '' && ran.stdout === want) {
    if (falsify) fail(name, 'a falsified result passes'); else console.log(`ok   ${name} (${shown.length} lines)`);
  } else if (falsify && ran.status === 0) caught++;
  else fail(name, `exit ${ran.status}\n--- expected\n${want}--- printed\n${ran.stdout}${ran.stderr}`);
}
console.log(bad ? `${bad} problem(s)` : falsify ? `demo: ${caught} falsified results refused` : `demo: ok, ${blocks.length} programs`);
process.exit(bad ? 1 : 0);
