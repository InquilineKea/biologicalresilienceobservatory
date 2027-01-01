# Run with bash from a reviewed project copy. Uses macOS JavaScriptCore and Python 3.
set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/cohorts
mkdir -p "$out"
core=(src/engine.js src/network.js src/reserves.js src/maintenance.js src/ledger.js src/cohort.js)
function cohort_experiment(){
  local loader=$1 name=$2
  shift 2
  printf 'Running %s\n' "$name"
  osascript -l JavaScript "$loader" "${core[@]}" "$@" | gzip -n > "$out/$name.json.gz"
}
osascript -l JavaScript tests/run.js "${core[@]}" tests/cohort-verify.js > "$out/kernel.json"
cohort_experiment tests/run.js training src/learn.js tests/fit5.js
cohort_experiment tests/run.js extra-grid tests/complete-grid.js
python3 -IS tests/freeze5.py
cohort_experiment tests/apply5.js feedback src/learn.js tests/meter5.js
python3 -IS tests/lock5.py
cohort_experiment tests/apply5.js holdout tests/holdout5.js
cohort_experiment tests/apply5.js shuffle tests/negative5.js
cohort_experiment tests/apply5.js fees tests/fees5.js
cohort_experiment tests/apply5.js fixtures tests/fixtures5.js
cohort_experiment tests/run.js inference src/population.js src/filters.js src/design.js tests/infer5.js
python3 -IS python-reference/cohort.py
python3 -IS tests/report5.py
python3 -IS tests/endpoints5.py
python3 -IS tests/figure5.py
python3 -IS build.py
bash tests/cohort-extra.sh
python3 -IS tests/report5.py
python3 -IS build.py
