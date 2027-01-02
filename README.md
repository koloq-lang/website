# koloq.org

The site of Koloq, static, built with [Astro](https://astro.build).

```bash
npm ci --ignore-scripts
npm run dev                        # http://localhost:4321
npm run build                      # dist/
node scripts/check_site.mjs dist   # links, names, no resource of another site
scripts/check_examples.sh          # examples/ with the kqc and kqvm of the PATH
```

To run these checks against a given build of the toolchain (the kit's variables, the `koloq`
checkout, small machines), see [`scripts/README.md`](scripts/README.md).

**A built site is read through a local server**, never opened as a file: its addresses
(`/_astro/…`) are absolute, and under `file://` the style sheet does not load. The CI's
artifact `site` is read the same way:

```bash
gh run download <run> --repo koloq-lang/website -n site -D <directory>
python3 -m http.server 8080 -d <directory>   # http://localhost:8080
```

**The documentation is not in this repository.** `koloq doc` builds it from a tag of the
toolchain; once the site is built, it is put in place and indexed:

```bash
scripts/assemble_docs.sh 1.0.0-rc.1 <directory> latest
npx pagefind --site dist --glob 'docs/latest/**/*.html'
```

**The numbers of the home page are counted**, from the toolchain's sources at a tag, into
`src/data/counts.json`; a module or a tool missing from `src/data/catalog.json` fails:

```bash
node scripts/count.mjs <checkout of the toolchain> b27
```

**The commands of the Install page are checked** against the installers' sources:

```bash
node scripts/check_install.mjs <checkout of the toolchain> <ref> [<checkout of vscode-koloq> <ref>]
```

**The Download page is generated** from a release's files, its `SHA256SUMS` and their list:
`src/data/release.json` is never written by hand; it holds the release the site offers. The example of
`examples/release/`, made up, tests the script; the page says when it shows it, and
`check_site.mjs --public` refuses it:

```bash
node scripts/release.mjs --example examples/release/SHA256SUMS examples/release/files.json > src/data/release.json
node --test scripts/release.test.mjs
```

For a release, the two files come from `gh` (see the head of `scripts/release.mjs`). The debug
packages (`*-debug.kqp`) are in the release, not on the page.

**The Why page's sentences have their sources** in `src/data/why.mjs`; the words they rest on
are looked for in the toolchain's documentation:

```bash
node scripts/check_why.mjs <checkout of the toolchain> <ref>
node scripts/check_demo.mjs [<checkout> <ref>]   # the 28 programs of Why, run; the part shown is 5 to 15 lines
node scripts/check_demo.mjs --falsify            # each falsified result must be refused
```

**The Quick card page** offers the card of the toolchain's repository (`doc/quick-card`) as a
PDF and shows its pages. Its files (`public/quick-card/`, `src/data/quick-card.json`) are
never edited by hand: they are rebuilt, at each release, once `src/data/release.json` names
it, with that release's signed kit on the `PATH` (`scripts/ci_toolchain.sh`, or the steps of
[`scripts/README.md`](scripts/README.md)), then committed:

```bash
KOLOQ_CARD_FONTS=<Noto Sans's folder> scripts/quick_card.sh <checkout of the toolchain> main
```

It refuses a `.dev` build or any other release than the site's, and writes nothing when an
example of the card fails with it: the card then waits for the next release. The card also
needs [Typst](https://github.com/typst/typst/releases) (0.15.1 built the committed one),
`pdftotext` or `gs`, and [Noto Sans](https://github.com/notofonts/latin-greek-cyrillic/releases)
(`NotoSans-v2.015`, its `NotoSans/hinted/ttf`); with other versions, look at the pages again.
No check fails when the card is older than the release: the page says which version checked it.

**The tutorial is the documentation's**: Start is its index, `src/data/tutorial.mjs`
its steps, whose pages `check_site.mjs` finds once the documentation is in place.

**`public/llms.txt`** says what Koloq is to a model, with its links; `check_site.mjs`
checks them and the name rule.

**The commits are checked too**: `scripts/check_commits.mjs` refuses one whose author or
committer is not `Koloq contributors <noreply@koloq.org>`, or whose message names a co-author
or a tool. It runs on every branch (`.github/workflows/commits.yml`): `main` moves only to a
head that passed, since a pushed commit is not rewritten. On `main` it runs again, and a commit
it refuses is not deployed.

**The CI's `examples` job** installs the newest release's kit (`scripts/ci_toolchain.sh`) and
runs the checks above with it, and the site with that release's documentation. It waits for
the repository variable `KOLOQ_REPO`; a private toolchain repository also needs the secret
`KOLOQ_READ_TOKEN` (`.github/workflows/site.yml`).
Before installing, it checks the release's `SHA256SUMS.minisig` with minisign and the project's
public key, fixed in the workflow (`KOLOQ_PUBLIC_KEY`), then each archive's SHA-256: a
wrong signature or sum fails the job with nothing installed. `scripts/ci_toolchain.test.sh`
tests that on a release it signs itself (it needs minisign).

**On main, that site is deployed** to GitHub Pages, at `koloq.org` (`public/CNAME`), once
`build` and `examples` have passed and `check_site.mjs --public` too. A run started by hand
for an older tag checks it and deploys nothing.

**Every program a page shows is a file of `examples/`**, with what it must print (`.out`) or
the diagnostics that refuse it (`.err`).

**The logo** is in `public/brand/`, shown and explained by the Brand page: SVG
drawings made by `brand/src/build_koloq_logo.py` from the font (those of Koloq Actor Mesh by
`brand/src/build_koloq_mesh_logo.py`), never edited by hand
(`brand/src/make_ico.py` makes the Windows installer's `.ico`). `public/mark.svg` and
`public/favicon.svg` are copies of two of them; `public/mark.webp`, `public/favicon.png` and
the sharing image `public/card.png` are converted by `scripts/icons.mjs`, not redrawn.

**The pages Ecosystem and Contribute**: the wishlist is `src/data/wishlist.md`; the
library Contribute shows is `examples/contribute/`.

The fonts of the titles and the code, Plus Jakarta Sans and JetBrains Mono, are under the SIL
Open Font License 1.1 (`public/fonts/`).

`src/grammars/koloq.tmLanguage.json` is a copy of the VS Code extension's grammar. The licence: MIT OR Apache-2.0.
