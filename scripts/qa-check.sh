#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "==> Running renderer smoke tests"
node --test tests/render-smoke.test.js

echo "==> Validating example JSON against schemas"
node scripts/validate-examples.js

echo "==> QA checks passed"
