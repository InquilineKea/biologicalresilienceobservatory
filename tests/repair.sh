set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/calibration
function assay(){
 local stress="$1"
 for mode in nuclear mitochondrial original none; do
  osascript -l JavaScript tests/aging-run.js repair "$mode" "$stress" | gzip -n > "$out/repair-$mode-$stress.json.gz"
 done
}
jobs=()
for i in 0 1 2 3; do assay "$i" & jobs+=("$!"); done
for pid in "${jobs[@]}"; do wait "$pid"; done
python3 -IS tests/repair-report.py
