// Copyright (c) 2026 Koloq contributors
// SPDX-License-Identifier: MIT OR Apache-2.0
// The demonstration of the Why page: [program of examples/why, title, text, chapters of the guide].
// scripts/check_demo.mjs compiles and runs each program, and compares what it prints.
export const parts = [
  ['Bases', [
    ['01-declarations', 'Values and variables', '`const` is computed by the compiler, `val` is given once, `var` changes. The type is written where you want it, and inferred elsewhere.', ['04-declarations-immutability', '05-primitive-types']],
    ['02-strings', 'Strings', 'Expressions go inside the text, with a width, a precision or a grouping. A string is sliced like an array.', ['22-formatted-strings', '07-literals']],
    ['03-collections', 'Arrays, tuples and maps', 'They have literals, and a `for`, a `val` or a `var` takes them apart.', ['09-arrays', '10-tuples', '11-maps']],
    ['04-nil', 'References that may be nil', '`?.` stops a chain at the first `nil`, and `??` gives a value instead.', ['20-logical-comparison-operators', '31-classes']],
  ]],
  ['Modelling data', [
    ['06-structs', 'Structs', 'A struct is a value: it is copied, compared field by field, and used as the key of a collection when its fields can be.', ['15-structs']],
    ['07-enums-typedefs', 'Enums and named types', 'A `typedef` makes a type of its own, a `typealias` a shorter name. An enum value prints its name.', ['16-enums', '17-typedef-typealias']],
    ['08-sum-types', 'Sum types', 'A value is one of several cases, each with its own fields. A `match` reads the fields of the case, and the compiler names a case it forgets.', ['12-variants']],
    ['09-match', 'Match', 'Patterns are values, ranges, tuples, structs or types, with a guard when needed. A `match` is a statement or a value.', ['25-match']],
    ['10-narrowing', 'Type tests', '`is` tests the exact type, and the name then has it, with no cast. `isfrom` also accepts what derives from it.', ['21-type-operators']],
  ]],
  ['Functions', [
    ['11-functions', 'Functions', 'Parameters have defaults and can be named at the call. Functions are overloaded by their types, and may be local.', ['27-functions']],
    ['12-lambdas', 'Lambdas', 'A lambda is a value: passed to a method, kept in an array, and holding what it captures.', ['29-lambdas']],
    ['13-iterators', 'Generators', 'A function that returns an `iterator` gives its values one by one with `yield`. A class that implements `Iterable` goes in a `for`.', ['14-iterators', '24-loops']],
  ]],
  ['Object model', [
    ['15-classes', 'Classes', 'Fields are fixed (`val`) or variable (`var`), private or not, of the object or of the class. A method that changes the object says `var`.', ['31-classes', '32-access-modifiers', '35-mutating-methods']],
    ['16-interfaces', 'Interfaces and abstract classes', 'The interface says what a payment can do. The abstract class writes what all payments share, and each subclass gives the rest. A transfer overrides only its label.', ['138-interfaces', '33-inheritance']],
    ['17-multiple-inheritance', 'Multiple inheritance', 'A class may extend several others. `super<Base>` says which one is meant.', ['33-inheritance']],
    ['18-operators', 'Operators', 'A class defines its operators, its indexing and its text.', ['34-operator-overloading']],
  ]],
  ['Extend and generalise', [
    ['20-extensions', 'Extensions', 'An extension adds methods to a type you did not write: a string, any array, an enum. It can also make that type hold an interface.', ['36-extensions', '138-interfaces']],
    ['21-generics', 'Generics', 'Functions, classes, structs and typedefs take type parameters. This cache works for any key and any value, and keeps only the results that are right.', ['18-generics', '17-typedef-typealias', '28-generic-functions']],
    ['22-constraints', 'Constraints', 'A type parameter may ask for an interface, or for a family of types. `Comparable`, `Equatable`, `Hashable` and `Printable` also apply to numbers, strings and characters.', ['06-type-families', '18-generics', '138-interfaces']],
  ]],
  ['Errors and resources', [
    ['23-exceptions', 'Exceptions', 'Each `catch` takes one class or several, and `finally` always runs. `try` is also a value.', ['37-exceptions']],
    ['24-using', 'Resources', '`using` closes the resource when its block is left, by its end, a `return` or an exception.', ['37-exceptions']],
  ]],
  ['Concurrency', [
    ['25-actors', 'Actors', 'An actor owns its state and handles one message at a time. Five shops sell three lamps, and no lock is taken.', ['38-actors-overview', '39-actor-classes', '40-messaging-sequencing']],
    ['26-ownership', 'What actors exchange', 'An array, a map or an object held by a variable is copied with `clone` or given away with `mov`. A frozen value is shared as it is, because nothing can change it.', ['42-data-passing-move', '139-frozen-values']],
    ['27-futures', 'Futures', '`async` starts a call and gives a future, `await` waits for it, and `within` limits the wait.', ['41-futures']],
    ['28-streams', 'Streams', 'An actor may answer with several values, read as they come.', ['41-futures']],
  ]],
  ['Around the language', [
    ['30-modules', 'Modules', 'A module shows what it exports and keeps the rest. Its doc-comments become its documentation.', ['45-modules-imports', '47-doc-comments']],
    ['31-c-libraries', 'C libraries', 'A C function is called from its library, with no C code to write.', ['90-lang.ffi']],
    ['32-reflection', 'Reflection', 'A program can read the type, the fields and the methods of a value, and use them by name.', ['92-lang.reflect']],
  ]],
];

// What the page leaves to the guide: [title, text, chapter, anchor].
export const more = [
  ['Loops, ranges and labels', '`for` over a range or a collection, `while`, and a `break` that names the loop it leaves.', '24-loops'],
  ['Arguments', 'A parameter cannot be assigned, unless it says `var`; assigning it leaves the variable of the caller as it was.', '30-argument-mutability'],
  ['Partial classes', 'One class written in several files.', '31-classes', '319-a-class-in-several-files-partial-class'],
  ['Transient attributes', 'An attribute left out of a copy, then given again by its initializer.', '31-classes', '3110-attributes-left-out-of-a-copy-transient'],
  ['Exclusive classes', 'Objects that are never copied.', '31-classes', '3111-objects-never-copied-exclusive-class'],
  ['Signals', 'An actor tells those who listen, without naming them.', '40-messaging-sequencing', '408-signals-emit-subscribe-and-handles'],
  ['Lifecycle and timers', 'What an actor does when it starts, stops or fails, and at the times it sets.', '43-lifecycle-timers'],
  ['Supervision and pools', 'Restarts set in a configuration file, and pools of workers that keep kinds of work apart.', '44-supervision-pools'],
  ['Pointers', 'The address of a value, with automatic dereferencing.', '13-pointers'],
  ['Annotations', 'Metadata on a declaration, for the VM, native functions and external symbols.', '46-annotations'],
  ['Serialisation', 'A value to bytes and back, between Koloq programs.', '60-serialize'],
  ['Libraries loaded at run time', 'A plugin opened from a path the program computes.', '89-lang.dynlib'],
];

// The part of a program the page shows: the lines between `//[` and `//]`, the pieces apart.
export function excerpt(source) {
  const pieces = [];
  let piece = null;
  for (const line of source.split('\n')) {
    if (line.trim() === '//[') piece = [];
    else if (line.trim() === '//]') { pieces.push(piece); piece = null; }
    else if (piece) piece.push(line);
  }
  if (piece) throw new Error('`//[` without `//]`');
  return pieces.map((lines) => {
    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.search(/\S/)));
    return lines.map((l) => l.slice(indent)).join('\n');
  }).join('\n\n');
}
// The whole program, without the marks.
export const whole = (source) => source.split('\n').filter((l) => !/^\s*\/\/[[\]]$/.test(l)).join('\n').trim();
// The files of a program: one, or those of a folder, the main one last.
export const filesOf = (name, all) => all.filter((f) => f === `${name}.kq` || f.startsWith(`${name}/`)).filter((f) => f.endsWith('.kq'))
  .sort((a, b) => Number(a.endsWith('/main.kq')) - Number(b.endsWith('/main.kq')));
