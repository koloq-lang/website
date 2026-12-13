# The site's checks, against a given kit

Each check below says what it verifies, what it needs, and how to run it. Run them from the
root of this repository, after `npm ci --ignore-scripts`. The CI's `examples` job
(`.github/workflows/site.yml`) runs the same commands with the newest release's kit.

| Check | Verifies | Kit | Checkout of `koloq` |
|-------|----------|-----|---------------------|
| `node scripts/count.mjs <checkout> <tag>` | The home page's numbers, and that `src/data/catalog.json` lists every module and tool | no | yes, at the tag |
| `node scripts/check_demo.mjs [<checkout> <ref>]` | The programs of the Why page compile, run and print their `.out` | yes | optional |
| `scripts/check_examples.sh` | Every `examples/*.kq` prints its `.out`, is refused with its `.err`, or serves its `.http`; the `examples/contribute` library passes `koloq test` | yes | no |
| `npm run build` | The site builds into `dist/` | no | no |
| `node scripts/check_site.mjs dist` | Links, former names, no resource of another site, every example with its code | no | no |

`check_demo.mjs --falsify` falsifies each result: every program must then fail.
Two more checks read the checkout the same way: `check_why.mjs <checkout> <ref>` and
`check_install.mjs <checkout> <ref>`.

## What a check needs

**The kit** is an installed toolchain: one directory with `bin/`, `lib/` and `doc/`. The
checks call `kqc`, `kqvm` and `koloq` from the `PATH`. A kit needs no variable when it is the
only one (its VM finds its files from its own path), but a machine that has an older kit
installed will serve that one instead: its `kqc` is found first, or `KOLOQ_STD_LIB` points
at its library, and the build fails (for example with `KQL-E005`, an object file of another
version). So set them all, to the kit under test:

```bash
export PATH="$kit/bin:$PATH"
export KOLOQ_HOME="$work/home"   # the KOLOQ_HOME given to install.sh below
export KOLOQ_STD_LIB="$kit/lib" KOLOQ_STD_BIN="$kit/bin" KOLOQ_STD_DOC="$kit/doc"
kqc --version    # the build under test, not another
```

**The `koloq` checkout** is the toolchain's repository at the build's tag. `count.mjs` reads
its `std/`, `toolchain/tools/` and `doc/lang/guide/` with `git ls-tree`, so the tag must be
there: a full clone, or `--depth 1 --branch <tag>`. `check_demo.mjs` uses it only to check
that the chapters the page links exist.

## Run against a build (`b36` as the example)

`gh` must be logged in (`gh auth login`, or `GH_TOKEN` set): the repository is public, but `gh` refuses
anonymous calls.

Download the kit from the build's release and verify it before installing anything. The kit
is the `koloq-<version>-linux-x86_64.tar.gz` of the release; `--from` makes `install.sh`
install from the files you checked, and its `KOLOQ_HOME` keeps everything inside the directory
you give it (nothing is written to `~/.koloq` or your skills).

```bash
build=b36
work="$(mktemp -d)"

# 1. The release's files, and their checksums.
gh release download "$build" -R koloq-lang/koloq -D "$work/files" \
    -p SHA256SUMS -p SHA256SUMS.minisig -p 'koloq-[0-9]*-linux-x86_64.tar.gz'
(cd "$work/files" && sha256sum -c --ignore-missing SHA256SUMS)   # every file must say OK

# 2. Install it, into the work directory only. The warning "SHA256SUMS's signature not checked"
#    is expected here: `scripts/ci_toolchain.sh` (below) is the signed path.
KOLOQ_HOME="$work/home" HOME="$work" sh <(gh api -H 'Accept: application/vnd.github.raw' \
    "repos/koloq-lang/koloq/contents/install/install.sh?ref=$build") --from "$work/files"
kit="$(echo "$work"/home/toolchains/*)"

# 3. The kit's variables (see above).
export PATH="$kit/bin:$PATH" KOLOQ_HOME="$work/home"
export KOLOQ_STD_LIB="$kit/lib" KOLOQ_STD_BIN="$kit/bin" KOLOQ_STD_DOC="$kit/doc"
kqc --version

# 4. The checkout of the toolchain at the tag.
git clone --branch "$build" https://github.com/koloq-lang/koloq "$work/koloq"

# 5. The checks.
node scripts/count.mjs "$work/koloq" "$build"
node scripts/check_demo.mjs "$work/koloq" "$build"
scripts/check_examples.sh
npm run build
node scripts/check_site.mjs dist
```

`SHA256SUMS` itself is signed: `scripts/ci_toolchain.sh` checks `SHA256SUMS.minisig` with
minisign and the project's public key (`KOLOQ_PUBLIC_KEY`, in `.github/workflows/site.yml`)
before anything is installed, then each archive's SHA-256. It does the whole of steps 1 and 2
(`KOLOQ_PUBLIC_KEY=<key> scripts/ci_toolchain.sh koloq-lang/koloq "$work" <tag>`; it writes
`$work/home` and `$work/docs`, and needs `minisign`). Use it when the signature matters.

`count.mjs` writes `src/data/counts.json`: restore it with `git checkout src/data/counts.json`
if the run was only a check.

The documentation is not part of these checks: `check_site.mjs` skips `/docs/` when it is
absent. To check the site with the release's documentation, see `scripts/assemble_docs.sh` and
the CI job.

## Small machines

With b36 and earlier builds, `koloq test` on a machine without swap can fail with
`cannot allocate memory (ENOMEM)` when it starts `kqvm`, even with free memory, and `-j 1` does not
help (this affects the `examples/contribute` step of `check_examples.sh`). Builds after b36 fix it. On
b36, add swap or run `sysctl vm.overcommit_memory=1`.
