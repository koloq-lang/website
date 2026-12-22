// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// The steps of the tutorial. Its text lives in Koloq,
// doc/lang/tutorial/, published by koloq doc beside the guide; this page is only its index.
// Each step: [page, title, what it teaches, the tool it shows, minutes]. The page names are those of
// doc/lang/tutorial/; check_site.mjs finds each page once the documentation is in place.
export const root = '/docs/latest/lang/tutorial/';
export const href = (page) => `${root}${page}.html`;

export const steps = [
  ['00-install-and-say-hello', 'Install and say hello', 'Values, `val` and `var`, the basic types, string interpolation.', 'Installing the kit, `koloq repl`, the VS Code extension.', 10],
  ['01-a-first-program', 'A first program', 'A program, functions, constants, prices in cents, `for` over an array.', '`koloq new` and `koloq run`; reading a diagnostic of `kqc`.', 15],
  ['02-shape-the-data', 'Shape the data', 'Structs, enums, arrays, maps, `typedef`.', 'The editor: completion, hover, live diagnostics, go to definition.', 20],
  ['03-products-and-orders', 'Products and orders', 'Classes, `init`, `var` methods, `private`, inheritance, `Printable`.', '`koloq test`: a first test and its expected output.', 25],
  ['04-when-things-go-wrong', 'When things go wrong', 'Exceptions, `try` and `catch`, `nil`, `?.` and `??`, `using`.', 'Reading a stack trace; the debugger in VS Code, then `koloq dbg`.', 30],
  ['05-split-into-modules', 'Split into modules', 'Modules, `import` and `export`, doc comments and their examples.', '`koloq doc`: the package\'s documentation, its examples run as tests.', 25],
  ['06-read-the-catalog', 'Read the catalog', 'The standard library: files, JSON, text.', 'The standard library reference; trying an API in `koloq repl`.', 20],
  ['07-reports', 'Reports', 'Sum types and `match`, generics, extensions, lambdas, iterators.', '`koloq repl` to try a form before writing it.', 35],
  ['08-a-command-line-tool', 'A command-line tool', 'Arguments, standard input and output, the exit code.', 'Command-line test cases: arguments, input, output, exit code.', 20],
  ['09-a-shared-stock', 'A shared stock', 'Actors, `spawn`, `await` and `async`, a stream of answers.', 'The debugger on several actors: one thread each.', 35],
  ['10-serve-the-orders', 'Serve the orders', 'An HTTP server and its client, JSON in the answer.', 'A test with a server running.', 25],
  ['11-where-does-the-time-go', 'Where does the time go', 'Reading your own program.', '`koloq profile` and `koloq prof`: hot functions, lines, the heap.', 20],
  ['12-share-it', 'Share it', 'Dependencies and the manifest.', '`koloq add`, `koloq pack` into a `.kqp`, `kqapp install` on the runtime alone.', 25],
  ['13-with-a-coding-agent', 'With a coding agent', 'Nothing new in the language.', 'The skills for coding agents, and `koloq mcp`.', 10],
  ['14-working-in-vs-code', 'Working in VS Code', 'Nothing new in the language: a small project of its own, `tally`, from start to profile.', 'The VS Code extension: create a package, build and run it, test, debug, profile.', 20],
  ['15-where-to-go-next', 'Where to go next', 'What the tutorial leaves out: FFI, reflection, signals, timers and supervision, links between nodes.', 'The guide, the specification, the demonstrations.', 5],
];

// The short path: steps 0 to 5 are enough to write, test, debug and document a program.
export const short = 6;
