#!/usr/bin/env bash
# Copyright (c) 2026 Koloq contributors
# SPDX-License-Identifier: MIT OR Apache-2.0
# Compiles and runs every examples/*.kq with the toolchain on the PATH:
#   <name>.out  the program must compile, run, and print exactly this
#   <name>.err  the program must be refused, with exactly these diagnostics
#   <name>.http the program serves on 127.0.0.1:8080, and answers the `$ curl` line with the rest
#               (run on another port, in case this one is taken)
# Then the library of /contribute, examples/contribute/: `koloq test` must pass its test program
# and the example of its documentation, as the page shows.
# A program finds the files of examples/data/ beside it.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
failed=0
for src in examples/*.kq; do
    name="$(basename "$src" .kq)"
    dir="$work/$name"
    mkdir -p "$dir"
    cp "$src" "$dir/main.kq"
    cp examples/data/* "$dir/"
    cd "$dir"
    if [ -f "$root/examples/$name.out" ]; then
        want="$root/examples/$name.out"
        if kqc main.kq -d . -c ./cache --kqx "$name" --quiet >build.log 2>&1; then
            kqvm "$name.kqx" >got 2>&1 || echo "exit status $?" >>got
        else
            cp build.log got
        fi
    elif [ -f "$root/examples/$name.err" ]; then
        want="$root/examples/$name.err"
        if kqc main.kq -d . -c ./cache --kqx "$name" >build.log 2>&1; then
            echo "compiled, and must not" >got
        else
            grep -v '^Compiling program' build.log >got || true
        fi
    elif [ -f "$root/examples/$name.http" ]; then
        want="$root/examples/$name.http"
        port=$((20000 + RANDOM % 20000))
        sed -i "s/127\.0\.0\.1:8080/127.0.0.1:$port/" main.kq
        head -1 "$want" >got
        if kqc main.kq -d . -c ./cache --kqx "$name" --quiet >build.log 2>&1; then
            timeout 20 kqvm "$name.kqx" >served 2>&1 &
            pid=$!
            url="$(sed -n '1s/^\$ curl //p' "$want")"
            curl -s --max-time 5 --retry 20 --retry-delay 0 --retry-connrefused \
                "${url/:8080/:$port}" >>got || echo "curl failed" >>got
            echo >>got
            kill "$pid" 2>/dev/null || true
            wait "$pid" 2>/dev/null || true
        else
            cat build.log >>got
        fi
    else
        echo "FAIL $name: no .out, .err nor .http"; failed=1; cd "$root"; continue
    fi
    if diff -u "$want" got; then echo "ok   $name"; else echo "FAIL $name"; failed=1; fi
    cd "$root"
done
cp -r examples/contribute "$work/contribute"
if (cd "$work/contribute" && koloq test) >"$work/contribute.log" 2>&1 &&
    grep -qx 'test doc/complex.of ... ok' "$work/contribute.log"; then
    echo "ok   contribute"
else
    cat "$work/contribute.log"; echo "FAIL contribute"; failed=1
fi
exit $failed
