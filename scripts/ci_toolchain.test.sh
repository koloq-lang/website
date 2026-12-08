#!/usr/bin/env bash
# Copyright (c) 2026 Koloq contributors
# SPDX-License-Identifier: MIT OR Apache-2.0
# Tests ci_toolchain.sh's signature check on a release made here: a key made for the
# test signs its SHA256SUMS, and a gh on the PATH serves its files. A good release is installed;
# a wrong key, a changed SHA256SUMS, a missing signature, a changed archive or no key at all
# fail before anything is installed. Needs minisign.
set -euo pipefail
cd "$(dirname "$0")/.."
script="$PWD/scripts/ci_toolchain.sh"
command -v minisign >/dev/null 2>&1 || { echo "ci_toolchain.test: minisign is needed" >&2; exit 1; }
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# Two keys: the project's, for the test, and another.
minisign -G -W -p "$work/good.pub" -s "$work/good.key" >/dev/null
minisign -G -W -p "$work/other.pub" -s "$work/other.key" >/dev/null
good="$(tail -1 "$work/good.pub")"
other="$(tail -1 "$work/other.pub")"

# A release b1: a kit, its documentation, SHA256SUMS signed by the good key.
make_release() {
    rm -rf "$work/release" && mkdir -p "$work/release" "$work/src/koloq-1.0.0-linux-x86_64/bin" \
        "$work/src/koloq-docs-1.0.0"
    echo kit >"$work/src/koloq-1.0.0-linux-x86_64/bin/kqc"
    echo docs >"$work/src/koloq-docs-1.0.0/index.html"
    tar -czf "$work/release/koloq-1.0.0-linux-x86_64.tar.gz" -C "$work/src" koloq-1.0.0-linux-x86_64
    tar -czf "$work/release/koloq-docs-1.0.0.tar.gz" -C "$work/src" koloq-docs-1.0.0
    (cd "$work/release" && sha256sum koloq-*.tar.gz >SHA256SUMS)
    minisign -S -s "$work/good.key" -m "$work/release/SHA256SUMS" -t "koloq b1" >/dev/null
}

# gh, as ci_toolchain.sh calls it, serving $work/release; install.sh only says how it was called.
mkdir -p "$work/bin"
cat >"$work/bin/gh" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
case "$1 $2" in
    "release list") echo b1 ;;
    "release view") ls "$FAKE_RELEASE" ;;
    "release download")
        shift 2; dir=""; pats=()
        while [ $# -gt 0 ]; do
            case "$1" in -D) dir="$2"; shift ;; -p) pats+=("$2"); shift ;; esac; shift
        done
        for p in "${pats[@]}"; do
            for f in "$FAKE_RELEASE"/$p; do [ -f "$f" ] && cp "$f" "$dir/"; done
        done ;;
    "api -H")
        cat <<'SH'
mkdir -p "$KOLOQ_HOME/bin"
echo "install.sh $* key=$KOLOQ_PUBLIC_KEY" >"$KOLOQ_HOME/installed"
SH
        ;;
    *) echo "fake gh: $*" >&2; exit 2 ;;
esac
EOF
chmod +x "$work/bin/gh"
export PATH="$work/bin:$PATH" FAKE_RELEASE="$work/release"

failed=0
# run <name> <key> <expect: ok|refused> <text the output must hold>
run() {
    local name="$1" key="$2" expect="$3" text="$4" out status=0
    rm -rf "$work/kq"
    out="$(KOLOQ_PUBLIC_KEY="$key" "$script" x/y "$work/kq" 2>&1)" || status=$?
    if [ "$expect" = ok ]; then
        if [ $status -eq 0 ] && [ -f "$work/kq/home/installed" ] && grep -q -- "$text" <<<"$out" &&
            grep -q -- "--require-signature key=$key" "$work/kq/home/installed" && [ -d "$work/kq/docs" ]; then
            echo "ok   $name"
        else echo "FAIL $name (status $status)"; echo "$out" | sed 's/^/     /'; failed=1; fi
    else
        if [ $status -ne 0 ] && [ ! -e "$work/kq/home" ] && grep -q -- "$text" <<<"$out"; then
            echo "ok   $name"
        else echo "FAIL $name (status $status, home $( [ -e "$work/kq/home" ] && echo made || echo absent ))"
            echo "$out" | sed 's/^/     /'; failed=1; fi
    fi
}

make_release
run "a good signature is installed" "$good" ok "tag=b1"
run "another key is refused" "$other" refused "signature is not the project's key"
run "no key is refused" "" refused "KOLOQ_PUBLIC_KEY is not set"
echo "0000000000000000000000000000000000000000000000000000000000000000  koloq-extra.tar.gz" \
    >>"$work/release/SHA256SUMS"
run "a changed SHA256SUMS is refused" "$good" refused "signature is not the project's key"
make_release
rm "$work/release/SHA256SUMS.minisig"
run "a release without signature is refused" "$good" refused "has no SHA256SUMS.minisig"
make_release
echo more >>"$work/release/koloq-1.0.0-linux-x86_64.tar.gz"
run "a changed archive is refused" "$good" refused "does not have the SHA-256"
exit $failed
