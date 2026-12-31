#!/bin/bash
# Does a mild stress before a bigger one protect, and can the damage-driven defense
# be fitted without breaking the restriction result? Writes benchmarks/calibration/hormesis.json.
set -e
cd "$(dirname "$0")/.."
SRC="src/engine.js src/network.js src/reserves.js src/maintenance.js src/ledger.js src/cohort.js src/restriction.js src/aging.js"
GAINS=$(python3 -c "print('['+','.join('%.2f'%(i*0.02) for i in range(0,31))+']')")
for H in 0.3 0.6 1.2; do
  osascript -l JavaScript tests/cohort-run.js "{\"half\":$H,\"gains\":$GAINS}" $SRC tests/hormesis-fit.js > "benchmarks/calibration/hormesis-fit-$H.json" &
done
wait
SET=$(python3 tests/hormesis-settings.py)
osascript -l JavaScript tests/cohort-run.js "$SET" $SRC tests/hormesis.js > benchmarks/calibration/hormesis-grid.json
python3 tests/hormesis-report.py
