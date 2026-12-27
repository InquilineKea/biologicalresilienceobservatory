set -euo pipefail
cd "$(dirname "$0")/.."
for run in sweep paths; do
 dest=sweep
 if [[ "$run" = paths ]]; then dest=opening; fi
 osascript -l JavaScript tests/run.js src/models.js src/engine.js src/operators.js src/experiments.js "tests/$run.js" | gzip -n > "benchmarks/$dest.json.gz"
done
python3 -IS tests/records.py
python3 -IS tests/summarize.py
