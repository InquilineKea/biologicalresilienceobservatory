# Jitter the constants nobody measured, refit, and see which conclusions survive.
set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/calibration
draws=${DRAWS:-100}   # per chunk, four chunks per mode
step=${STEP:-0.05}
osascript -l JavaScript tests/robustness.js nominal 1 1 "$step" > "$out/robustness-nominal.json"
jobs=()
for mode in cr crnet; do
  for seed in 1 2 3 4; do
    osascript -l JavaScript tests/robustness.js "$mode" "$seed" "$draws" "$step" \
      | gzip -n > "$out/robustness-$mode-$seed.json.gz" &
    jobs+=("$!")
  done
done
for pid in "${jobs[@]}"; do wait "$pid"; done
python3 -IS tests/robustness-report.py
