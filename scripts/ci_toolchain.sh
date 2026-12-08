#!/usr/bin/env bash
# Copyright (c) 2026 Koloq contributors
# SPDX-License-Identifier: MIT OR Apache-2.0
# Installs, for the site's checks, the Linux x86_64 kit of the newest release of the toolchain,
# a pre-release included (what install.sh --pre takes), with the release's own install.sh.
# While the toolchain's repository is private, install.sh cannot download it: gh does, with a
# token, and install.sh installs from those files (--from).
# Before anything is installed, SHA256SUMS's signature is checked with minisign and the key
# KOLOQ_PUBLIC_KEY, which the caller fixes: not the key of the install.sh it downloads,
# which comes from the same release. Then each downloaded file is checked against SHA256SUMS.
#   KOLOQ_PUBLIC_KEY=<key> GH_TOKEN=<token> scripts/ci_toolchain.sh <owner/repo> <work-dir> [<tag>]
# Writes <work-dir>/home (the kit, its commands in home/bin), <work-dir>/docs (the documentation
# of the release, when it has its archive) and prints tag=<tag> and version=<version>.
set -euo pipefail
repo="${1:?owner/repo}"
work="${2:?work directory}"
tag="${3:-}"
fail() { echo "ci_toolchain: $*" >&2; exit 1; }
[ -n "${KOLOQ_PUBLIC_KEY:-}" ] || fail "KOLOQ_PUBLIC_KEY is not set: the release's signature cannot be checked"
command -v minisign >/dev/null 2>&1 || fail "minisign is not installed: the release's signature cannot be checked"
[ -n "$tag" ] || tag="$(gh release list -R "$repo" --limit 20 --exclude-drafts --json tagName --jq '.[0].tagName')"
[ -n "$tag" ] || fail "no release in $repo"
assets="$(gh release view "$tag" -R "$repo" --json assets --jq '.assets[].name')"
for want in SHA256SUMS SHA256SUMS.minisig 'koloq-[0-9]*-linux-x86_64.tar.gz'; do
    # shellcheck disable=SC2254
    printf '%s\n' "$assets" | while read -r a; do case "$a" in $want) echo "$a";; esac; done | grep -q . ||
        fail "$tag has no $want: not a signed release under the expected names"
done
mkdir -p "$work/files"
gh release download "$tag" -R "$repo" -D "$work/files" --clobber -p SHA256SUMS -p SHA256SUMS.minisig
minisign -V -q -P "$KOLOQ_PUBLIC_KEY" -m "$work/files/SHA256SUMS" ||
    fail "$tag: SHA256SUMS's signature is not the project's key: refused, nothing installed"
echo "ci_toolchain: $tag: SHA256SUMS signed by the project's key" >&2
pattern=(-p 'koloq-[0-9]*-linux-x86_64.tar.gz')
printf '%s\n' "$assets" | grep -q '^koloq-docs-.*\.tar\.gz$' && pattern+=(-p 'koloq-docs-*.tar.gz')
gh release download "$tag" -R "$repo" -D "$work/files" --clobber "${pattern[@]}"
for f in "$work/files"/koloq-*.tar.gz; do
    name="$(basename "$f")"
    want="$(awk -v n="$name" '{ sub(/^\*/, "", $2) } $2 == n { print $1 }' "$work/files/SHA256SUMS")"
    [ -n "$want" ] || fail "$tag: SHA256SUMS does not name $name: refused, nothing installed"
    [ "$(sha256sum "$f" | awk '{print $1}')" = "$want" ] ||
        fail "$tag: $name does not have the SHA-256 SHA256SUMS gives: refused, nothing installed"
done
gh api -H 'Accept: application/vnd.github.raw' "repos/$repo/contents/install/install.sh?ref=$tag" >"$work/install.sh"
KOLOQ_HOME="$work/home" HOME="$work" KOLOQ_PUBLIC_KEY="$KOLOQ_PUBLIC_KEY" \
    sh "$work/install.sh" --from "$work/files" --require-signature >&2
kit="$(basename "$work/files"/koloq-[0-9]*-linux-x86_64.tar.gz)"
version="${kit#koloq-}"
version="${version%-linux-x86_64.tar.gz}"
if [ -f "$work/files/koloq-docs-$version.tar.gz" ]; then
    tar -xzf "$work/files/koloq-docs-$version.tar.gz" -C "$work"
    mv "$work/koloq-docs-$version" "$work/docs"
fi
echo "tag=$tag"
echo "version=$version"
