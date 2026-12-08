// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// Checks that the words the Why page rests on (src/data/why.mjs) are in the toolchain's
// documentation at a ref.
//   node scripts/check_why.mjs <checkout of the toolchain> <ref>
import { execFileSync } from 'node:child_process';
import { sources } from '../src/data/why.mjs';

const [repo, ref] = process.argv.slice(2);
if (!repo || !ref) { console.error('usage: node scripts/check_why.mjs <checkout> <ref>'); process.exit(2); }
const flat = (s) => s.replace(/\s+/g, ' ');
let bad = 0;
for (const s of sources) {
  let text = '';
  try { text = execFileSync('git', ['-C', repo, 'show', `${ref}:${s.path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch {}
  if (!flat(text).includes(flat(s.quote))) { console.error(`${s.path}: no ${JSON.stringify(s.quote)}`); bad++; }
}
console.log(bad ? `${bad} problem(s)` : `why: ok (${ref})`);
process.exit(bad ? 1 : 0);
