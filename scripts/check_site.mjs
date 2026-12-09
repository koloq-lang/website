// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Checks the built site, the documentation apart (it is koloq doc's): internal links, the
// former names, Actor Mesh only as coming, every example with its code, and that no page calls another
// site; llms.txt's links and names too. --public refuses the Download page's example and a news article whose build or
// date is still missing: for the site that goes online.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';

const args = process.argv.slice(2);
const root = args.find((a) => a !== '--public') ?? 'dist';
const problems = [];
// The project's and its tools' former names (NXA, NXO, NXE, NXL, NXD among them): none on a public page.
const OLD = /\b(?:Nexus|nxlang|nx-lang|nxpkg|nxc|nvm|nxapp|nxrepl|nxdbg|nxprof|nxlsp|nxdoc|nxmcp|dnx|nx[aoeld])\b|\.nx\b/i;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = join(dir, e.name);
  if (e.isDirectory()) return p === join(root, 'docs') || p === join(root, 'pagefind') ? [] : walk(p);
  return p.endsWith('.html') ? [p] : [];
});
for (const file of walk(root)) {
  const html = readFileSync(file, 'utf8');
  const text = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]*>/g, ' ');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"#?]*)[^"]*"/g)) {
    if (!url || /^(https?:|mailto:|data:)/.test(url)) continue;
    let target = url.startsWith('/') ? join(root, url) : join(dirname(file), url);
    // The documentation is put in place after the build, and may be absent.
    if (url.startsWith('/docs/') && !existsSync(join(root, 'docs'))) continue;
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    if (!existsSync(target)) problems.push(`${file}: broken link ${url}`);
  }
  if (OLD.test(text)) problems.push(`${file}: a former name: ${text.match(OLD)[0]}`);
  // Actor Mesh is announced, never available: a page that names it says it is coming.
  if (/mesh/i.test(text) && !/\bcoming\b/i.test(text)) problems.push(`${file}: Actor Mesh without "coming"`);
  if (/actor mesh[^.]{0,40}\b(?:is|now) available/i.test(text)) problems.push(`${file}: Actor Mesh said available`);
  // An example shows its program: a figure without code is a program the build did not find.
  for (const [figure] of html.matchAll(/<figure class="example">[\s\S]*?<\/figure>/g))
    if (!figure.includes('astro-code')) problems.push(`${file}: an example without its program`);
  if (args.includes('--public') && html.includes('data-example')) problems.push(`${file}: the example of a release`);
  if (args.includes('--public') && html.includes('data-unfinished')) problems.push(`${file}: an article without its build or date`);
  if (/<(?:script|link|img)[^>]+(?:src|href)="https?:/.test(html.replace(/<link rel="canonical"[^>]*>/g, '')))
    problems.push(`${file}: a resource of another site`);
  // --public: every koloq.org address a page gives, in a link or a command to copy (the install
  // scripts, https://koloq.org/install.sh and install.ps1), is a file of the site that goes online.
  if (args.includes('--public'))
    for (const [, path] of html.matchAll(/https:\/\/koloq\.org(\/[A-Za-z0-9._\/-]*)/g)) {
      let target = join(root, path);
      if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
      // /404/ is 404.html, the page Pages serves for an address it does not have.
      if (!existsSync(target) && !existsSync(join(root, path.replace(/\/$/, '') + '.html')))
        problems.push(`${file}: https://koloq.org${path} is not served`);
    }
}
const llms = join(root, 'llms.txt');
if (!existsSync(llms)) problems.push('llms.txt: missing');
else {
  const text = readFileSync(llms, 'utf8');
  for (const [, path] of text.matchAll(/\]\(https:\/\/koloq\.org(\/[^)#]*)\)/g)) {
    if (path.startsWith('/docs/') && !existsSync(join(root, 'docs'))) continue;
    let target = join(root, path);
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    if (!existsSync(target)) problems.push(`llms.txt: broken link ${path}`);
  }
  if (/\]\((?!https:\/\/koloq\.org\/)/.test(text)) problems.push('llms.txt: a link off koloq.org');
  // The documentation's addresses are its own: they change with the toolchain.
  const words = text.replace(/\]\([^)]*\)/g, "]()");
  if (OLD.test(words)) problems.push(`llms.txt: a former name: ${words.match(OLD)[0]}`);
}
for (const p of problems) console.error(p);
console.log(problems.length ? `${problems.length} problem(s)` : 'site: ok');
process.exit(problems.length ? 1 : 0);
