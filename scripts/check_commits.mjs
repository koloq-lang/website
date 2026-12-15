// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Checks every commit of a ref: its author and committer are the project's, and its message
// names no co-author, tool, model or company. A pushed commit is not rewritten, so this runs on
// the branches too (.github/workflows/commits.yml), before main moves.
//   node scripts/check_commits.mjs [<ref>] [<repository>]     (HEAD, here)
import { execFileSync } from 'node:child_process';

const [ref = 'HEAD', repo = '.'] = process.argv.slice(2);
const IDENTITY = 'Koloq contributors <noreply@koloq.org>';
const REFUSED = [
  /^[ \t]*co-authored-by[ \t]*:.*$/im,
  /\bgenerated (?:with|by)\b.*$/im,
  /\b(?:claude|anthropic|openai|chatgpt|gpt-?\d|copilot|gemini|codex)\b/i,
];
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });

// A shallow clone would hide the commits to check.
if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
  console.error('commits: a shallow clone: fetch the whole history (fetch-depth: 0)');
  process.exit(2);
}
const commits = git('log', '--format=%H%x00%an <%ae>%x00%cn <%ce>%x00%s%x00%B%x1e', ref, '--').split('\x1e').map((c) => c.trimStart()).filter(Boolean);
let bad = 0;
for (const commit of commits) {
  const [hash, author, committer, subject, message] = commit.split('\0');
  const problems = [];
  if (author !== IDENTITY) problems.push(`the author is not ${IDENTITY}`);
  if (committer !== IDENTITY) problems.push(`the committer is not ${IDENTITY}`);
  for (const r of REFUSED) if (r.test(message)) problems.push(`the message has ${JSON.stringify(message.match(r)[0].trim())}`);
  for (const p of problems) console.error(`${hash.slice(0, 7)} ${subject}: ${p}`);
  if (problems.length) bad++;
}
console.log(bad ? `${bad} commit(s) refused` : `commits: ok, ${commits.length}`);
process.exit(bad ? 1 : 0);
