<!-- Copyright (c) 2026 Koloq contributors -->
<!-- SPDX-License-Identifier: MIT OR Apache-2.0 -->
<!-- The libraries we would love: the project's wishlist, shown by /ecosystem/. -->

Koloq's standard library covers files, processes, networking, HTTP/1.1, TLS, two databases,
some twenty data formats, modern cryptography, a rich terminal UI and actors. What it does not
have is the ecosystem around it: web frameworks, numerical computing, data science, graphics,
games. That is where we need you.

Each entry says what the library would do, what it would build on, and how hard we think it is:

- **good first library**: pure Koloq on top of the standard library, a few hundred lines, a
  clear scope;
- **intermediate**: a larger design, or a binding to a C library through `lang.ffi`;
- **advanced**: a big piece of work, performance-sensitive, or one that needs changes to the
  language or the VM to be done well.

"Today" says what the standard library already offers, so that you start from it rather than
next to it. To bind a C library, see [the FFI guide](/docs/latest/stdlib/guide/90-lang.ffi.html); to publish, see [Contribute](/contribute/).

---

## Web

Today: `net.http` is an HTTP/1.1 client and server with exact routing (method and path); the
server answers one request per connection. `template` has substitution, `if` and `for`.
`net.websocket`, `net.sse`, `net.oauth`, `encoding.markdown` and `encoding.html` (escaping) are
there too.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Router** | path parameters (`/users/{id}`), wildcards, method sets, route groups, on top of `net.http.Server` | `net.http`, `net.url` | good first library |
| **Cookies** | parse `Set-Cookie` and `Cookie`, a cookie jar for the client, signed cookies | `net.http`, `crypto` | good first library |
| **Static files** | serve a directory: MIME types, `ETag`, `If-Modified-Since`, ranges | `net.http`, `fs`, `encoding.mime` | good first library |
| **CORS** | a preflight and header handler for a router | the router | good first library |
| **Web framework** | router, middleware chain, sessions, CSRF, form and JSON binding, error pages: one coherent package | the router, cookies, `template`, `encoding.json` | intermediate |
| **Templates, extended** | `elif`, filters, includes and inheritance, autoescape by default, error positions | `template` as a model, `encoding.html` | intermediate |
| **HTML parser** | an HTML5 parser to a tree, CSS selectors, a sanitizer | `encoding.html` | intermediate |
| **HTTP/2** | an HTTP/2 client and server (frames, HPACK, streams over actors) | `net.tls` (ALPN), `net.http` | advanced |
| **GraphQL** | a schema, a query parser and an executor | `encoding.json`, `lang.reflect` | advanced |

## Data: databases and formats

Today: `db` has a common SQL interface with SQLite (the system `libsqlite3`, through the FFI)
and PostgreSQL (protocol v3 written in Koloq). Formats read and write JSON, NDJSON, TOML, YAML
(a safe subset), XML, CSV, INI, binary, Base64/32, PEM; `compress` has gzip/zlib, zip and tar.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Connection pool** | a pool of `db` connections shared by actors, with limits and health checks | `db`, actors | good first library |
| **Migrations** | versioned SQL migrations, up and down, a history table | `db`, `fs` | good first library |
| **MessagePack / CBOR** | encode and decode, with the same tree style as `encoding.json` | `encoding.binary` | good first library |
| **Redis client** | the RESP protocol: commands, pipelining, pub/sub | `net`, `net.tls` | intermediate |
| **MySQL / MariaDB driver** | a `db` driver speaking the MySQL protocol | `net`, `net.tls`, `crypto`, `db` | intermediate |
| **Query builder / ORM** | typed queries, mapping rows to classes | `db`, `lang.reflect` | intermediate |
| **JSON Schema** | full JSON Schema validation (draft 2020-12) | `encoding.json`, `regex` | intermediate |
| **YAML, complete** | anchors, aliases, block scalars, tags | `encoding.yaml` as a base | intermediate |
| **zstd / brotli / xz** | compression and decompression | `lang.ffi` to libzstd, libbrotli, liblzma | intermediate |
| **Protocol Buffers** | a `.proto` compiler to Koloq, encoding and decoding | `encoding.binary` | advanced |
| **gRPC** | clients and servers | Protocol Buffers, HTTP/2 | advanced |
| **Parquet / Arrow** | read and write columnar files | `lang.ffi` to Arrow's C library, or pure Koloq | advanced |
| **MongoDB driver** | BSON and the wire protocol | `net`, `net.tls` | advanced |

## Numerical computing and mathematics

Today: `math` has the scalar functions of `float64` (natives in C), `stats` descriptive
statistics and a simple linear regression, `bigint`, `decimal`, and `random` (SplitMix64, with
a Gaussian). There are no vectors, matrices or complex numbers.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Complex numbers** | a `Complex` type and its functions | `math` | good first library |
| **Distributions** | pdf, cdf, quantiles and sampling for normal, exponential, Poisson, binomial, gamma, beta, Student's t, chi-square | `math`, `random` | good first library |
| **Statistical tests** | t-tests, chi-square, Kolmogorov-Smirnov, Mann-Whitney | distributions, `stats` | good first library |
| **Number theory** | integer square root, primality, modular inverse, factoring for `bigint` | `bigint` | good first library |
| **Small linear algebra** | vectors and matrices of `float64` for 2D/3D and small systems: products, transpose, inverse, solve | pure Koloq | good first library |
| **N-dimensional arrays** | a typed n-d array: shape, strides, slicing, broadcasting, element-wise operations, reductions | pure Koloq, then C natives for speed | advanced |
| **BLAS / LAPACK bindings** | matrix products, decompositions, eigenvalues on the n-d array | `lang.ffi` to OpenBLAS or the system's BLAS | intermediate |
| **FFT** | real and complex transforms | `lang.ffi` to FFTW or pocketfft, or pure Koloq | intermediate |
| **Optimization** | root finding, minimization (Nelder-Mead, BFGS), least squares | n-d arrays or small linear algebra | intermediate |
| **Integration and ODEs** | quadrature, interpolation, splines, ODE solvers | small linear algebra | intermediate |
| **Automatic differentiation** | forward and reverse mode on scalars, then arrays | n-d arrays | advanced |

## Data science

Today: nothing beyond `encoding.csv` (rows of strings) and `stats`. A Jupyter kernel exists as a
prototype; `display` shows HTML, Markdown, SVG or PNG that you give it in a notebook.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Tables** | a typed column table: CSV in and out, select, filter, sort, group by, join, aggregate | `encoding.csv`, `stats`, `sort` | intermediate |
| **Plotting to SVG** | line, scatter, bar and histogram charts written as SVG, shown by `display` | `display`, `encoding.xml` | intermediate |
| **Dataframes** | a columnar dataframe on n-d arrays, with missing values and dates | n-d arrays, `datetime` | advanced |

## Machine learning

Today: the `ai` module is a common interface to language models (chat, streaming, tools,
structured output, agents), with providers as packages (Anthropic, OpenAI-compatible, Ollama).
It is experimental and does no learning itself.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Classic ML** | linear and logistic regression, k-means, k-NN, decision trees, train/test split, metrics | small linear algebra or n-d arrays | intermediate |
| **Embeddings** | an `embed` call in the `ai` providers, and cosine search over the vectors | `ai`, the providers | good first library |
| **Vector index** | approximate nearest-neighbour search (HNSW) | n-d arrays or `array<float64>` | intermediate |
| **ONNX inference** | run a trained model locally | `lang.ffi` to ONNX Runtime's C API | advanced |
| **Tokenizers** | BPE and WordPiece tokenizers compatible with common model files | `encoding.json`, `unicode` | intermediate |
| **Neural networks** | layers, losses, training on CPU | n-d arrays, automatic differentiation | advanced |

## Graphics and user interfaces

Today: `term` and `tui` give a full terminal UI (widgets, windows made of text cells, mouse,
text charts). There is no window, no pixel, no image codec.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Image codecs** | decode and encode PNG, JPEG, GIF; an RGBA buffer type | `lang.ffi` to libpng, libjpeg-turbo, or pure Koloq for PNG with `compress` | intermediate |
| **2D drawing** | lines, shapes, text and gradients onto an image buffer, saved as PNG or SVG | image codecs, or `lang.ffi` to Cairo | intermediate |
| **SVG builder** | build SVG documents with a typed API | `encoding.xml` | good first library |
| **Windowing** | open a window, receive keyboard, mouse and resize events, present a pixel buffer | `lang.ffi` to SDL2 or GLFW | advanced |
| **Native GUI toolkit** | buttons, text fields, layouts in a real window | windowing and 2D drawing, or `lang.ffi` to a toolkit | advanced |

## Games

Today: nothing dedicated; actor timers give a clock, the terminal gives a keyboard.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Terminal game kit** | a game loop, sprites made of cells, input, collisions, on `tui` | `tui`, `term`, actor timers | good first library |
| **2D game kit** | a window, a loop, sprites, input, sound | windowing, image codecs, audio | advanced |
| **Audio** | play and record sound, WAV in and out | `lang.ffi` to miniaudio or PortAudio | intermediate |
| **Physics 2D** | rigid bodies, collisions | small linear algebra, or `lang.ffi` to Box2D | intermediate |

## Systems and networking

Today: `fs`, `process` (pipes), `os.signal`, `net` (TCP, UDP, local sockets), `net.tls`,
`net.dns`, `net.smtp` (sending), `crypto` (on OpenSSL), `log`, `cli`.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **More log sinks** | syslog, JSON lines, rotation, a network sink | `log` (`Sink`) | good first library |
| **Nested CLI commands** | sub-sub-commands, shell completion scripts | `cli` | good first library |
| **IMAP client** | read mailboxes | `net.tls`, `net.mail` | intermediate |
| **MQTT client** | publish and subscribe | `net`, `net.tls` | intermediate |
| **Native file watching** | inotify, FSEvents, ReadDirectoryChangesW instead of polling | `lang.ffi` | intermediate |
| **Pseudo-terminals** | spawn a process on a pty (for terminals, expect-like tools) | `lang.ffi` to `openpty`/ConPTY | intermediate |
| **SSH client** | sessions, command execution, SFTP | `lang.ffi` to libssh, or `crypto` and `net` | advanced |

## Concurrency

Today: actors are part of the language (spawn, await, async, futures, streams, timers,
supervision, worker pools), in one process.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Parallel helpers** | `parallel_map`, a work pool, fan-out/fan-in over arrays | actors, futures | good first library |
| **Rate limiting and retries** | token buckets, backoff, circuit breakers, as actors | actors, `time` | good first library |
| **Job queue** | a persistent queue of jobs run by supervised workers | actors, `db` or `fs` | intermediate |

## Native bridges (FFI)

Today: `lang.ffi` calls C libraries through libffi: scalars, strings, opaque pointers, flat
structs and arrays, out-parameters, callbacks during the call.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Bindings generator** | read a C header and write the `lang.ffi` declarations | a C header parser in Koloq, or libclang through `lang.ffi` | advanced |
| **Binding of your favourite C library** | wrap it the way `db` wraps SQLite: a safe Koloq API, errors as exceptions | `lang.ffi` | intermediate |

## Tools

Today: `koloq` (build, test, packages, profiling), `kqc`, `koloq repl`, `koloq dbg`,
`koloq prof`, `koloq lsp`, `koloq doc`, `koloq mcp`, a VS Code extension.

| Library | What it would do | Built on | Difficulty |
|---|---|---|---|
| **Editor support** | syntax and LSP set-up for Neovim, Emacs, Helix, JetBrains, Zed | `koloq lsp` | good first library |
| **Formatter rules, linters** | style checks and fixes run by `koloq` | `kqtc` (the compiler library) | intermediate |
| **Benchmark harness** | statistics and comparisons for `test.bench` results, reports | `test.bench`, `stats` | good first library |
| **Property-based testing** | generators and shrinking on top of `test` | `test`, `random` | intermediate |
