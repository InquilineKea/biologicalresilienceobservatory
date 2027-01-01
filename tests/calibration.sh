# On macOS, rebuild all fitted parameters and simulations from the measurement record.
set -euo pipefail
cd "$(dirname "$0")/.."
out=benchmarks/calibration
osascript -l JavaScript tests/aging-run.js profile > "$out/profiles.json"
python3 -IS tests/aging-fit.py
osascript -l JavaScript tests/aging-run.js checks > "$out/checks.json"
bash tests/aging-sweep.sh
bash tests/aging-draws.sh
python3 -IS tests/aging-report.py
bash tests/robustness.sh
bash tests/hormesis.sh
python3 -IS python-reference/calibration.py
bash tests/repair.sh
python3 -IS tests/calibration-figure.py
python3 -IS build.py
