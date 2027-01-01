# Two follow-up studies on the cohort results: retraining from scratch, and the
# assumptions behind the ranking. Both reuse the frozen rules and the same held-out
# organisms as the published run.
set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/cohorts
core=(src/engine.js src/network.js src/reserves.js src/maintenance.js src/ledger.js src/cohort.js)
osascript -l JavaScript tests/cohort-run.js '{"holdout":48}' "${core[@]}" tests/cohort-budget.js > "$out/budget.json"
jobs=()
for chunk in '[0,1,2,3]' '[4,5,6,7]' '[8,9,10,11]' '[12,13,14,15]'; do
  osascript -l JavaScript tests/cohort-run.js "{\"seeds\":$chunk,\"holdout\":48}" \
    "${core[@]}" src/learn.js tests/retrain5.js > "$out/retrain-${chunk//[^0-9]/}.json" &
  jobs+=("$!")
done
for pid in "${jobs[@]}"; do wait "$pid"; done
python3 -IS tests/cohort-extra.py
