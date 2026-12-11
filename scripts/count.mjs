// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Counts what the home page shows, from the toolchain's sources at a tag, into
// src/data/counts.json; fails when src/data/catalog.json misses or invents a module or a tool.
//   node scripts/count.mjs <checkout of the toolchain> <tag>
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const [repo, tag] = process.argv.slice(2);
if (!repo || !tag) { console.error('usage: node scripts/count.mjs <checkout> <tag>'); process.exit(2); }
const list = (dir) => execFileSync('git', ['-C', repo, 'ls-tree', '-r', '--name-only', tag, '--', dir],
  { encoding: 'utf8', maxBuffer: 1 << 26 }).trim().split('\n').map((p) => p.slice(dir.length));
const std = 'std/', toolsDir = 'toolchain/tools/';
const guide = 'doc/lang/guide/';
// A module is a directory of the standard library that holds .kq files (stdlib_modules.sh).
const modules = [...new Set(list(std).filter((p) => p.endsWith('.kq') && p.includes('/'))
  .map((p) => p.slice(0, p.lastIndexOf('/')).replaceAll('/', '.')))].sort();
const tools = [...new Set(list(toolsDir).filter((p) => p.includes('/')).map((p) => p.split('/')[0]))];
const chapters = list(guide).filter((p) => /^\d+-[^/]*\.md$/.test(p)).length;

const catalog = JSON.parse(readFileSync(new URL('../src/data/catalog.json', import.meta.url)));
const problems = [];
const compare = (what, real, listed) => {
  for (const x of real) if (!listed.includes(x)) problems.push(`${what} ${x}: not in the catalog`);
  for (const x of listed) if (!real.includes(x)) problems.push(`${what} ${x}: not in ${tag}`);
  for (const x of listed) if (listed.indexOf(x) !== listed.lastIndexOf(x)) problems.push(`${what} ${x}: listed twice`);
};
compare('module', modules, catalog.domains.flatMap((d) => d.modules));
// A tool's sources are in toolchain/tools/<source>, which its command may not name (koloq-repl: kqrepl).
compare('tool', tools, [...catalog.tools.filter((t) => !t.outside).map((t) => t.source ?? t.name), ...catalog.internal]);
for (const p of problems) console.error(p);
if (problems.length) process.exit(1);
const counts = { tag, modules: modules.length, chapters };
writeFileSync(new URL('../src/data/counts.json', import.meta.url), JSON.stringify(counts, null, 2) + '\n');
console.log(counts);
