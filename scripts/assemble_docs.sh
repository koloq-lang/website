#!/usr/bin/env bash
# Copyright (c) 2026 Koloq contributors
# SPDX-License-Identifier: MIT OR Apache-2.0
# Puts one version of the documentation, as koloq doc built it, in the built site.
#   scripts/assemble_docs.sh <version> <directory> [latest]
set -euo pipefail
cd "$(dirname "$0")/.."
version="${1:?version}"
dir="${2:?directory}"
[ -f "$dir/index.html" ] || { echo "$dir has no index.html" >&2; exit 1; }
[ -d dist ] || { echo "build the site first" >&2; exit 1; }
for name in "$version" ${3:+latest}; do
    mkdir -p "dist/docs/$name"
    cp -R "$dir"/. "dist/docs/$name/"
done
