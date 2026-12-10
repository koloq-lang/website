// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// What the Why page says, each sentence with its source: the file and the words it rests on,
// which scripts/check_why.mjs looks for.
const guide = (page, quote, label = 'guide') => ({ label, href: `/docs/latest/lang/guide/${page}.html`, path: `doc/lang/guide/${page}.md`, quote });
const std = (page, quote) => ({ label: page.replace(/^\d+-/, ''), href: `/docs/latest/stdlib/guide/${page}.html`, path: `doc/lang/guide/${page}.md`, quote });
const spec = (page, quote) => ({ label: 'specification', href: `/docs/latest/lang/spec/${page}.html`, path: `doc/lang/spec/${page}.md`, quote });

const types = guide('01-introduction', '**Static typing** with powerful type inference');
const vm = guide('01-introduction', 'executed on the **Koloq Virtual Machine (VM)**');
const isolated = guide('38-actors-overview', 'each actor has its own heap');

const readme = (quote) => ({ label: 'README', href: 'https://github.com/koloq-lang/koloq#readme', path: 'README.md', quote });

export const gains = [
  ['Compiled', 'kqc compiles your program to bytecode, which the Koloq virtual machine runs. The compiler is written in Koloq, and compiles itself.', [vm, readme('compiler written in Koloq itself'), readme('The tools, all built by the toolchain itself')]],
  ['Typed', 'Types are checked before the program runs, and mostly inferred: val n = 3 is enough. A match on an enum that forgets a member does not compile.', [types, guide('25-match', 'A member it forgets is an error that names it (`KQC-E359`)')]],
  ['Portable', 'One built package serves macOS, Linux and Windows, on x86_64 and arm64: bytecode does not depend on the machine.', [guide('appendix-g-koloq', 'Bytecode is portable, so one `.kqp` serves every platform.'), readme('Supported platforms: macOS (Apple silicon and x86_64), Linux (x86_64 and arm64), Windows (x86_64 and arm64).')]],
  ['Safe with concurrency', 'An actor owns its state and handles one message at a time. No lock to take, and no object that can change is shared.', [isolated, spec('11-actors', 'An actor runs one handler at a time, to its end.')]],
  ['Complete', 'One kit: a standard library with HTTP, TLS, JSON, databases and cryptography, and the tools to build, test, debug and profile.', [std('80-net.http', '`net.http` is an HTTP/1.1 client and server'), std('104-net.tls', '`net.tls`'), std('65-encoding.json', '`encoding.json` parses and produces JSON'), std('83-db', '`db`'), std('86-crypto', '`crypto`'), readme('| `koloq` | the package manager: build, run, test'), readme('| `koloq-dbg`, `kqvm-dbg` | `kqdbg`, `vm/` | the debugger'), readme('| `koloq-prof` | `kqprof` | the profiler |')]],
  ['Easy to ship', 'koloq pack makes one file, a .kqp. Whoever receives it needs only the Runtime: kqapp installs it as a command.', [guide('appendix-g-koloq', 'in one file ready to hand to others'), guide('appendix-j-kqapp', 'You do not need the compiler, a project or `git` for it')]],
  ['Errors that help', 'An error names the line, and often what to write instead.', [guide('appendix-i-error-codes', 'the form to write instead, or the name nearest a misspelt one')]],
  ['Quick to try', 'koloq repl runs what you type, line by line, and shows each value with its type.', [guide('appendix-m-koloq-repl', 'you type a line of Koloq and see its result at once')]],
];

export const sources = gains.flatMap(([, , s]) => s);
