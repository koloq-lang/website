#!/usr/bin/env bash
# Copyright (c) 2026 Koloq contributors
# SPDX-License-Identifier: MIT OR Apache-2.0
# TEMPORARY: remove this script, and its step in .github/workflows/site.yml, at the next
# release of the toolchain that contains its commits 4883a88 ("koloq-doc: the pages use the
# kq- classes the stylesheets define, and the K mark") and a7f277d ("The names a user sees
# say Koloq: KQA, the formats, kqdbg, kqa, koloq").
#
# The documentation of b33 was generated with the nx- classes and ids of the earlier
# generator, which its stylesheets no longer define (the mark shows at the page's full
# width), with the N mark, and with the former names of the assembly language and of the
# binary formats. This does to the extracted pages what those two commits do:
#   4883a88  every nx- class and id becomes kq- (the 88 names of that commit, all a prefix
#            swap), and assets/koloq_logo_mark.svg and assets/koloq_favicon.svg become the K
#            of public/brand/; prose that names the extension nx-vscode is left as it is;
#   a7f277d  NXA becomes KQA, the titles of the four formats NXO, NXE, NXL, NXD become KQO,
#            KQX, KQS, KQD (with their lower-case data-title and the KQO card), the card
#            pillar-card nxa becomes pillar-card kqa, the heading "5. In KQA" of the
#            compatibility page has its anchor 5-in-kqa, and the test paths nxa/… of the
#            executable format's specification are kqa/….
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
find "$dir" -name '*.html' -print0 | xargs -0 perl -pi -e '
    s/\bnx-(?!vscode)/kq-/g;
    s/\bNXA\b/KQA/g;
    s/pillar-card nxa\b/pillar-card kqa/g;
    s/\b5-in-nxa\b/5-in-kqa/g;
    s{<code>nxa/}{<code>kqa/}g;
    s/\bNXO( \x{e2}\x{80}\x{94} Koloq Object File Format| Object Format)/KQO$1/g;
    s/\bNXE( \x{e2}\x{80}\x{94} Koloq Executable File Format)/KQX$1/g;
    s/\bNXL( \x{e2}\x{80}\x{94} Koloq Static Library Format)/KQS$1/g;
    s/\bNXD( \x{e2}\x{80}\x{94} Koloq Dynamic Library Format)/KQD$1/g;
    s/\bnxo( \x{e2}\x{80}\x{94} koloq object file format)/kqo$1/g;
    s/\bnxe( \x{e2}\x{80}\x{94} koloq executable file format)/kqx$1/g;
    s/\bnxl( \x{e2}\x{80}\x{94} koloq static library format)/kqs$1/g;
    s/\bnxd( \x{e2}\x{80}\x{94} koloq dynamic library format)/kqd$1/g;'
cp public/brand/koloq_mark.svg "$dir/assets/koloq_logo_mark.svg"
cp public/brand/koloq_favicon.svg "$dir/assets/koloq_favicon.svg"
left="$( { grep -rlP '\bnx-(?!vscode)|\bNXA\b|\bNX[OELD]\b|pillar-card nxa|5-in-nxa|<code>nxa/' "$dir" --include='*.html' || true; } | wc -l)"
[ "$left" = 0 ] || { echo "patch_docs_t248: $left page(s) still with a former name" >&2; exit 1; }
echo "patch_docs_t248: $dir: kq- classes and ids, the K mark and favicon, KQA and the format names"
