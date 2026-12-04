#!/usr/bin/env bash
# Compiles the pure-logic modules and their unit tests with tsc, then runs them with Node's test runner.
# Needs Node 18+ and TypeScript (tsc). No Lens Studio needed. Output goes to a temporary folder.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
tsc --target ES2021 --module commonjs --strict --skipLibCheck --rootDir "$root" --outDir "$out" \
  "$here/node-shims.d.ts" "$here/review.test.ts" "$here/sight.test.ts"
node --test "$out"/agent/tests/*.test.js
