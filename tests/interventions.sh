set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/interventions
function run_intervention_experiment(){
  local name=$1
  shift
  osascript -l JavaScript tests/run.js src/engine.js src/network.js src/reserves.js src/maintenance.js "$@" | gzip -n > "$out/$name.json.gz"
}
run_intervention_experiment investment tests/invest.js
run_intervention_experiment caps tests/caps.js
run_intervention_experiment ledger src/ledger.js tests/ledger.js
run_intervention_experiment stress src/ledger.js tests/stress.js
run_intervention_experiment paths src/ledger.js tests/paths4.js
run_intervention_experiment price tests/price.js
run_intervention_experiment protocol src/protocol.js tests/protocol.js
run_intervention_experiment bridge src/dynamics.js src/bridge.js tests/bridge.js
python3 -IS python-reference/investment.py
python3 -IS tests/report4.py
python3 -IS tests/figure4.py
python3 -IS build.py
