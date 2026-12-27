# Recreate the third-session data and build the self-contained application.
set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/dynamics
function test_dynamics_script(){
 osascript -l JavaScript tests/run.js src/engine.js src/network.js src/reserves.js src/dynamics.js src/warnings.js "tests/$1.js"
}
test_dynamics_script dynamics | gzip -n > "$out/operators.json.gz"
python3 -IS python-reference/operator_check.py
test_dynamics_script reserve-screen | gzip -n > "$out/reserves.json.gz"
test_dynamics_script low | gzip -n > "$out/low.json.gz"
test_dynamics_script combined | gzip -n > "$out/combined.json.gz"
test_dynamics_script joint-threshold > "$out/thresholds.json"
test_dynamics_script disputed > "$out/disputed.json"
test_dynamics_script resource-path > "$out/resource-path.json"
python3 -IS python-reference/atlas.py
python3 -IS python-reference/resource_check.py
python3 -IS python-reference/refine.py
python3 -IS python-reference/path_check.py
python3 -IS python-reference/figure.py
python3 -IS build.py
