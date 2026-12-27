set -euo pipefail
cd "$(dirname "$0")/.."
function run_reversal_script(){
 osascript -l JavaScript tests/run.js src/engine.js src/network.js "tests/$1.js"
}
out=benchmarks/network
run_reversal_script network-pool > "$out/pool-grid.json"
run_reversal_script network-pool-raw | gzip -n > "$out/pool-states.json.gz"
run_reversal_script network-crossings > "$out/crossings.json"
run_reversal_script network-interactions > "$out/interaction-crossings.json"
python3 -IS python-reference/reversals.py
python3 -IS python-reference/check_crossings.py
