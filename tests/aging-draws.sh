set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/calibration
jobs=()
for name in young old oldFit oldLowFit; do
  osascript -l JavaScript tests/aging-run.js draws "$name" | gzip -n > "$out/draws-$name.json.gz" &
  jobs+=("$!")
done
for pid in "${jobs[@]}"; do wait "$pid"; done
