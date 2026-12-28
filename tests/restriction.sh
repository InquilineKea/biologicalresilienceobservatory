# Rebuild nutrient history experiments using the system JavaScript runtime on macOS.
set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/restriction
mkdir -p "$out"
function run_conditioning(){
  osascript -l JavaScript tests/run.js src/engine.js src/network.js src/reserves.js src/maintenance.js src/ledger.js src/cohort.js src/restriction.js "tests/restriction-$1.js"
}
run_conditioning check > "$out/checks.json"
run_conditioning samples | gzip -n > "$out/paths.json.gz"
run_conditioning trials | gzip -n > "$out/trials.json.gz"
run_conditioning boundaries > "$out/brackets.json"
run_conditioning tolerance > "$out/tolerance.json"
python3 -IS python-reference/restriction.py
python3 -IS tests/restriction-report.py
python3 -IS tests/restriction-figure.py
python3 -IS build.py
