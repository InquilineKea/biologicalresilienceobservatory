# First-party simulator workloads using the macOS system runtime.
set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/calibration
function sweep(){
  osascript -l JavaScript tests/aging-run.js "$@"
}
function group(){
  local i="$1"
  sweep sweep "$i" | gzip -n > "$out/sweep-$i.json.gz"
  if [[ "$i" == 0 || "$i" == 3 ]]; then
    sweep cube "$i" | gzip -n > "$out/cube-$i.json.gz"
  fi
}
sweep transfer > "$out/transfer.json"
jobs=()
for i in 0 1 2 3; do group "$i" & jobs+=("$!"); done
sweep limits | gzip -n > "$out/limits.json.gz"
for pid in "${jobs[@]}"; do wait "$pid"; done
