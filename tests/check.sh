set -eu
cd "$(dirname "$0")/.."
python3 -IS build.py
osascript -l JavaScript tests/run.js src/models.js src/engine.js src/operators.js src/experiments.js tests/verify.js > benchmarks/results.json
python3 -IS python-reference/check.py
node tests/page.cjs
