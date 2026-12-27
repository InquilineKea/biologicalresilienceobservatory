set -euo pipefail
cd "$(dirname "$0")/.."
function run_network_script(){
 osascript -l JavaScript tests/run.js src/engine.js src/network.js "tests/$1.js"
}
out=benchmarks/network
run_network_script network-check > "$out/checks.json"
osascript -l JavaScript tests/run.js src/engine.js src/network.js src/network-guides.js tests/network-guides-check.js > "$out/guides.json"
run_network_script network-grid > "$out/sweeps.json"
run_network_script mechanism-screen | gzip -n > "$out/contrasts.json.gz"
run_network_script network-raw | gzip -n > "$out/sweep-states.json.gz"
python3 -IS python-reference/network_check.py
