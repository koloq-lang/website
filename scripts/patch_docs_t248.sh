#!/usr/bin/env bash
# Copyright (c) 2026 Koloq contributors
# SPDX-License-Identifier: MIT OR Apache-2.0
# TEMPORARY: remove this script, and its step in .github/workflows/site.yml, at the next
# release of the toolchain that contains its commit 4883a88 ("koloq-doc: the pages use the
# kq- classes the stylesheets define, and the K mark").
#
# The documentation of b33 was generated with the nx- classes and ids of the earlier
# generator, which its stylesheets no longer define (the mark shows at the page's full
# width), and with the N mark. This does to the extracted pages what 4883a88 does to the
# generator: every nx- class and id becomes kq- (the 88 names of that commit, all a prefix
# swap), and assets/koloq_logo_mark.svg and assets/koloq_favicon.svg become the K of
# public/brand/. Prose that names the extension nx-vscode is left as it is.
# A documentation without any nx- class is left untouched.
#   scripts/patch_docs_t248.sh <docs directory>
set -euo pipefail
cd "$(dirname "$0")/.."
dir="${1:?docs directory}"
[ -f "$dir/index.html" ] || { echo "$dir has no index.html" >&2; exit 1; }
if ! grep -rqE 'class="([^"]* )?nx-' "$dir" --include='*.html'; then
    echo "patch_docs_t248: no nx- class in $dir: nothing to do (remove this step)"
    exit 0
fi
find "$dir" -name '*.html' -print0 | xargs -0 perl -pi -e 's/\bnx-(?!vscode)/kq-/g'
cp public/brand/koloq_mark.svg "$dir/assets/koloq_logo_mark.svg"
cp public/brand/koloq_favicon.svg "$dir/assets/koloq_favicon.svg"
left="$( { grep -rlP '\bnx-(?!vscode)' "$dir" --include='*.html' || true; } | wc -l)"
[ "$left" = 0 ] || { echo "patch_docs_t248: $left page(s) still with an nx- name" >&2; exit 1; }
echo "patch_docs_t248: $dir: nx- classes and ids now kq-, the K mark and favicon"
