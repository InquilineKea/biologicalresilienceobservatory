# Regenerate SHA256SUMS over every tracked file except the manifest itself.
# Run this after any step that rewrites dist/ or benchmarks/, so that the
# `sha256sum -c SHA256SUMS` in the README and in CI keeps passing.
set -euo pipefail
cd "$(dirname "$0")/.."
hash=sha256sum
command -v "$hash" >/dev/null || hash="shasum -a 256"
git ls-files | grep -v '^SHA256SUMS$' | LC_ALL=C sort | xargs $hash > SHA256SUMS
echo "$(wc -l < SHA256SUMS) files in SHA256SUMS"
