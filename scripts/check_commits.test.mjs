// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Tests check_commits.mjs on repositories made here, one commit each on top of a good one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./check_commits.mjs', import.meta.url));
const us = { name: 'Koloq contributors', email: 'noreply@koloq.org' };
const other = { name: 'Ada', email: 'ada@example.org' };

function check(message, { author = us, committer = us, after } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'check-commits-'));
  try {
    const git = (a, c, ...args) => execFileSync('git', ['-C', dir, ...args], { stdio: 'pipe', env: {
      ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
      GIT_AUTHOR_NAME: a.name, GIT_AUTHOR_EMAIL: a.email, GIT_COMMITTER_NAME: c.name, GIT_COMMITTER_EMAIL: c.email } });
    git(us, us, 'init', '-q');
    git(us, us, 'commit', '-q', '--allow-empty', '-m', 'A good commit');
    git(author, committer, 'commit', '-q', '--allow-empty', '-m', message);
    if (after) git(us, us, 'commit', '-q', '--allow-empty', '-m', after);
    const r = spawnSync(process.execPath, [script, 'HEAD', dir], { encoding: 'utf8' });
    return { status: r.status, out: r.stdout + r.stderr };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('a good commit passes', () => {
  const r = check('Install: one directory per build\n\nThe page is generated from release.json, and says what the script does.');
  assert.equal(r.status, 0, r.out);
  assert.match(r.out, /commits: ok, 2/);
});
test('a co-author is refused, in the body and in any case', () => {
  for (const line of ['Co-Authored-By: Ada <ada@example.org>', 'co-authored-by: Ada <ada@example.org>']) {
    const r = check(`A title\n\nA body.\n\n${line}`);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /A title: the message has "co-authored-by/i);
  }
});
test('a tool, a model or a company is refused, in the title or the body', () => {
  for (const m of ['Fix by Claude', 'A title\n\nAsked to ChatGPT.', 'A title\n\nGenerated with a tool', 'A title\n\nnoreply@anthropic.com', 'Use GPT-5'])
    assert.equal(check(m).status, 1, m);
});
test('another author or committer is refused', () => {
  assert.match(check('A title', { author: other }).out, /the author is not/);
  assert.match(check('A title', { committer: other }).out, /the committer is not/);
});
test('a commit under the head is checked too', () => {
  assert.equal(check('A title\n\nCo-Authored-By: Ada <ada@example.org>', { after: 'A good commit on top' }).status, 1);
});
