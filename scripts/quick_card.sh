#!/usr/bin/env bash
# Copyright (c) 2026 Koloq contributors
# SPDX-License-Identifier: MIT OR Apache-2.0
# Rebuilds what the Quick card page publishes, from the card's sources (doc/quick-card of the
# toolchain's repository) at a ref: public/quick-card/ (the PDF and one PNG a page) and
# src/data/quick-card.json (the version that checked it, its topics, the sources' commit).
# The kqc and kqvm of the PATH must be the release the site offers (src/data/release.json):
# a .dev build, or any other, is refused before anything is written. An example of the card
# that fails with that release stops the card's build, and nothing is written either.
# Needs: git, node, and what the card's build.sh needs (typst, pdftotext or gs, Noto Sans,
# given in KOLOQ_CARD_FONTS). See README.md.
# Usage: scripts/quick_card.sh <checkout of the toolchain> [<ref>]
set -euo pipefail
checkout="${1:?usage: quick_card.sh <checkout of the toolchain> [<ref>]}"
ref="${2:-HEAD}"
cd "$(dirname "${BASH_SOURCE[0]}")/.."
fail() { echo "quick_card: $*" >&2; exit 1; }

release="$(node -p 'const r = require("./src/data/release.json"); r.version + "+" + r.tag')"
toolchain="$(kqc --version | head -1)"
case "$toolchain" in
    "kqc $release "*) ;;
    *) fail "the site offers $release, the kqc of the PATH is: $toolchain" ;;
esac

# The last commit that changed the card, as of the ref.
source="$(git -C "$checkout" log -1 --format=%H "$ref" -- doc/quick-card)"
[ -n "$source" ] || fail "no doc/quick-card at $ref"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
# LF endings whatever the checkout's settings: the card's scripts are run from the export.
git -C "$checkout" -c core.autocrlf=false -c core.eol=lf archive "$ref" doc/quick-card | tar -x -C "$work"
card="$work/doc/quick-card"
bash "$card/build.sh"

mkdir -p public/quick-card
rm -f public/quick-card/koloq-quick-card*
cp "$card"/pages/koloq-quick-card.pdf "$card"/pages/koloq-quick-card-*.png public/quick-card/
node - "$card" "$release" "$source" <<'JS'
const { readdirSync, readFileSync, writeFileSync, statSync } = require('node:fs');
const [card, release, source] = process.argv.slice(2);
const topics = readdirSync(`${card}/topics`)
  .flatMap((f) => [...readFileSync(`${card}/topics/${f}`, 'utf8').matchAll(/^#topic\((\d+)\)\[(.+)\]\s*$/gm)])
  .sort((a, b) => a[1] - b[1]).map((m) => m[2]);
if (!topics.length) throw new Error('no topic read from the card');
const pages = readdirSync('public/quick-card').filter((f) => f.endsWith('.png')).sort().map((file) => {
  // The width and height of a PNG are in its header.
  const head = readFileSync(`public/quick-card/${file}`);
  return { file, width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
});
const pdf = { file: 'koloq-quick-card.pdf', size: statSync('public/quick-card/koloq-quick-card.pdf').size };
writeFileSync('src/data/quick-card.json', JSON.stringify({ release, source, pdf, pages, topics }, null, 2) + '\n');
JS
echo "quick_card: public/quick-card/ and src/data/quick-card.json written, checked with $release"
